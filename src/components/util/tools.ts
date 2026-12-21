import cities, { DEFAULT_TIMEZONE } from "cities";
import { EBrigadeRef, EVehicle, Vehicle } from "typings";

export const getTime = (time: number) => {
    return new Date(time).toLocaleTimeString("pl", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const getSheetHeight = () => window.innerHeight / 3 + 24;

export const getDelay = (delay?: number) => {
    const isNumber = typeof delay === "number";
    const delayTime = msToTime(isNumber ? Math.abs(delay) : 0);

    return [
        isNumber ? (delayTime ? (delay > 0 ? "delayed" : "early") : "none") : "unknown",
        delayTime,
    ] as const;
};

export const msToTime = (ms: number, withSeconds?: boolean) => {
    let formattedTime: string[] = [];

    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    const remainingMinutes = minutes % 60;
    const remainingSeconds = seconds % 60;

    if (hours > 0) formattedTime.push(`${hours} h`);
    if (remainingMinutes > 0) formattedTime.push(`${remainingMinutes} min`);
    if (withSeconds) formattedTime.push(`${remainingSeconds} s`);

    return formattedTime.join(" ");
};

// Public transport data is keyed by the agency's local calendar day, which is not
// necessarily the device's one. The backend sends each city's timezone with /api6.
export const getCityTimezone = (city?: string) => cities[city!]?.timezone || DEFAULT_TIMEZONE;

// YYYY-MM-DD of the given instant in the city's timezone — en-CA formats as ISO.
export const getCityDate = (timestamp: number, timezone: string) =>
    new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(timestamp);

// Days since 2020-01-01, matching the backend `date` encoding for brigades
// (routeBrigades). The backend counts days in the city's timezone, so we derive the
// day index from that calendar day — this makes the value independent of the device's
// own timezone and correct across DST.
export const getDaysSince2020 = (timestamp: number, timezone: string) => {
    const [year, month, day] = getCityDate(timestamp, timezone).split("-").map(Number);

    return Math.floor(Date.UTC(year, month - 1, day) / 86400000) - 18262;
};

export const polylineToGeoJson = (polyline: string) => {
    const factor = 1e6;
    let index = 0;
    let lat = 0;
    let lng = 0;

    const geoJson: GeoJSON.Feature<GeoJSON.LineString> = {
        type: "Feature",
        geometry: {
            type: "LineString",
            coordinates: [],
        },
        properties: {},
    };

    while (index < polyline.length) {
        let b;
        let shift = 0;
        let result = 0;

        do {
            b = polyline.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);

        lat += (result >> 1) ^ -(result & 1);

        shift = 0;
        result = 0;

        do {
            b = polyline.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);

        lng += (result >> 1) ^ -(result & 1);

        geoJson.geometry.coordinates.push([lng / factor, lat / factor]);
    }

    return geoJson;
};

export const fadeColor = (hex: string, ratio: number, background = "#ffffff") => {
    const color = parseInt(hex.slice(1), 16);
    const bg = parseInt(background.slice(1), 16);

    const mix = (shift: number) => {
        const channel = (value: number) => (value >> shift) & 0xff;
        return Math.round(channel(color) * ratio + channel(bg) * (1 - ratio));
    };

    return `rgb(${mix(16)}, ${mix(8)}, ${mix(0)})`;
};

export const parseVehicleId = (id: string) => {
    const colonIdx = id.indexOf(":");
    const underscoreIdx = id.indexOf("_", colonIdx + 1);
    const vehicleType = id.slice(0, colonIdx);

    if (underscoreIdx === -1 || underscoreIdx === colonIdx + 1) {
        return {
            vehicleType,
            agency: "default",
            vehicleNumber: id.slice(colonIdx + 1),
        };
    }

    return {
        vehicleType,
        agency: id.slice(colonIdx + 1, underscoreIdx),
        vehicleNumber: id.slice(underscoreIdx + 1),
    };
};

// what a vehicle carries after its line: its brigade's name, a train its number
export const vehicleLabel = (vehicle: Vehicle): string =>
    vehicle[EVehicle.brigade]?.[EBrigadeRef.name] || vehicle[EVehicle.brigade]?.[EBrigadeRef.shortName] || "";

export const AlightType = {
    Regular: 1 << 0,
    Forbidden: 1 << 1,
    OnDemand: 1 << 2,
    IsLastStop: 1 << 3,
} as const;

export const getCityFromUrl = (routeCity?: string): string => {
    const fromQuery = new URLSearchParams(window.location.search).get("city");
    return fromQuery || routeCity || "";
};

export const buildCitySuffix = (entityCity: string | undefined, routeCity: string | undefined): string => {
    if (!entityCity || entityCity === routeCity) return "";
    return `?city=${encodeURIComponent(entityCity)}`;
};

export const share = (url: string) => {
    if (navigator.share !== undefined) {
        navigator.share({
            url: url,
        });
    } else {
        navigator.clipboard.writeText(url);
    }
};

const POLISH_FOLD: Record<string, string> = {
    ą: "a",
    ć: "c",
    ę: "e",
    ł: "l",
    ń: "n",
    ó: "o",
    ś: "s",
    ź: "z",
    ż: "z",
};

export const normalizeSearch = (value: string) =>
    value.toLowerCase().replace(/[ąćęłńóśźż]/g, (char) => POLISH_FOLD[char] ?? char);

// base64 of little-endian groups, one per colour: rgb u32, count u32, count × (x u16, y u16 across bbox)
export const decodeDots = (
    packed: string,
    bbox: [number, number, number, number],
): GeoJSON.FeatureCollection<GeoJSON.MultiPoint> => {
    const bytes = atob(packed);
    const u16 = (offset: number) => bytes.charCodeAt(offset) | (bytes.charCodeAt(offset + 1) << 8);
    const [west, south, east, north] = bbox;
    const lonStep = (east - west) / 0xffff;
    const latStep = (north - south) / 0xffff;
    const features: GeoJSON.Feature<GeoJSON.MultiPoint>[] = [];

    for (let offset = 0; offset < bytes.length; ) {
        const color = u16(offset) | (u16(offset + 2) << 16);
        const count = u16(offset + 4) | (u16(offset + 6) << 16);
        offset += 8;

        const coordinates: GeoJSON.Position[] = [];
        for (let i = 0; i < count; i++, offset += 4) {
            coordinates.push([west + u16(offset) * lonStep, south + u16(offset + 2) * latStep]);
        }

        features.push({
            type: "Feature",
            geometry: { type: "MultiPoint", coordinates },
            properties: { color: `#${color.toString(16).padStart(6, "0")}` },
        });
    }

    return { type: "FeatureCollection", features };
};
