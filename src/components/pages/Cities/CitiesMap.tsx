import { Box, Button, Typography } from "@mui/material";
import { LocationSearching } from "@mui/icons-material";
import { Marker, useMap } from "@vis.gl/react-maplibre";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { City } from "typings";
import { useMapStyleStore } from "@/hooks/useMapStyleStore";
import { countryOf, Flag } from "./countries";

// Markers whose anchors are closer than this (in pixels, at the current whole zoom level) merge.
const CLUSTER_X = 70;
const CLUSTER_Y = 36;
const MAX_CLUSTER_ZOOM = 14;
const MAP_MIN_ZOOM = 2;

type Cluster = { id: string; location: [number, number]; cities: City[] };

// Web Mercator in pixels at zoom 0, like the map uses.
const project = ([lon, lat]: [number, number]) => {
    const sin = Math.sin((lat * Math.PI) / 180);

    return {
        x: (256 * (lon + 180)) / 360,
        y: 256 * (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)),
    };
};

// Greedy clustering per whole zoom level, like supercluster: clusters change only when
// the zoom crosses a level, never while panning.
const clusterAt = (cities: City[], zoom: number): Cluster[] => {
    if (zoom >= MAX_CLUSTER_ZOOM) {
        return cities.map((city) => ({ id: city.id, location: city.location, cities: [city] }));
    }

    const scale = 2 ** zoom;
    const points = cities
        .map((city) => {
            const { x, y } = project(city.location);
            return { city, x: x * scale, y: y * scale };
        })
        // bigger cities first, so they become the clusters' anchors
        .sort(
            (a, b) =>
                Object.keys(b.city.agencies || {}).length - Object.keys(a.city.agencies || {}).length ||
                a.city.name.localeCompare(b.city.name),
        );

    const taken = new Set<City>();
    const clusters: Cluster[] = [];

    for (const point of points) {
        if (taken.has(point.city)) continue;

        const members = points.filter(
            (other) =>
                !taken.has(other.city) &&
                Math.abs(other.x - point.x) < CLUSTER_X &&
                Math.abs(other.y - point.y) < CLUSTER_Y,
        );
        members.forEach((member) => taken.add(member.city));

        const memberCities = members.map((member) => member.city);
        const mean = (axis: 0 | 1) =>
            memberCities.reduce((sum, city) => sum + city.location[axis], 0) / members.length;

        clusters.push({
            id: memberCities
                .map((city) => city.id)
                .sort()
                .join(","),
            location: [mean(0), mean(1)],
            cities: memberCities,
        });
    }

    return clusters;
};

const bounds = (cities: City[]): [[number, number], [number, number]] => {
    const lons = cities.map((city) => city.location[0]);
    const lats = cities.map((city) => city.location[1]);

    return [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
    ];
};

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

// The first view leaves out far-away outliers (e.g. Reykjavík seen from Poland), which would
// otherwise zoom the whole map out; they are still there when the user zooms out.
const OVERVIEW_RADIUS = 2000; // km

const overviewBounds = (cities: City[]) => {
    const lon = median(cities.map((city) => city.location[0]));
    const lat = median(cities.map((city) => city.location[1]));
    const km = (city: City) =>
        111 * Math.hypot(city.location[1] - lat, (city.location[0] - lon) * Math.cos((lat * Math.PI) / 180));

    const near = cities.filter((city) => km(city) <= OVERVIEW_RADIUS);
    return bounds(near.length >= cities.length / 2 ? near : cities);
};

const LIGHT = {
    background: "#ffffff",
    hover: "#eef0f2",
    text: "#1f1f1f",
    count: "#e8eaed",
    countText: "#5f6368",
};
const DARK = {
    background: "#292a2d",
    hover: "#3a3b3e",
    text: "#e3e3e3",
    count: "#444",
    countText: "#c4c7c5",
};

type Palette = typeof LIGHT;

type Props = {
    cities: City[];
    onCityClick: (city: City) => void;
    onClose: () => void;
};

export default ({ cities, onCityClick, onClose }: Props) => {
    const { current: mapRef } = useMap();
    const dark = useMapStyleStore((state) => state.basicAppearance === "dark");
    const [zoomLevel, setZoomLevel] = useState<number | null>(null);

    useEffect(() => {
        const map = mapRef?.getMap();
        if (!map || !cities.length) return;

        const previousMinZoom = map.getMinZoom();
        map.setMinZoom(MAP_MIN_ZOOM);
        map.fitBounds(overviewBounds(cities), {
            padding: { top: 64, bottom: 96, left: 64, right: 64 },
            duration: 0,
        });

        const onZoom = () => setZoomLevel(Math.round(map.getZoom()));
        onZoom();
        map.on("zoom", onZoom);

        return () => {
            map.off("zoom", onZoom);
            map.setMinZoom(previousMinZoom);
        };
    }, [mapRef, cities]);

    const clusters = useMemo(
        () => (zoomLevel === null ? [] : clusterAt(cities, zoomLevel)),
        [cities, zoomLevel],
    );

    const palette = dark ? DARK : LIGHT;

    return (
        <>
            {clusters.map((cluster) => (
                <Marker
                    key={cluster.id}
                    longitude={cluster.location[0]}
                    latitude={cluster.location[1]}
                    anchor="bottom"
                    offset={[0, -6]}
                    style={{ zIndex: cluster.cities.length > 1 ? 2 : 1 }}
                    onClick={(e) => {
                        e.originalEvent.stopPropagation();

                        if (cluster.cities.length === 1) return onCityClick(cluster.cities[0]);

                        mapRef?.fitBounds(bounds(cluster.cities), {
                            padding: 140,
                            maxZoom: MAX_CLUSTER_ZOOM,
                            duration: 600,
                        });
                    }}
                >
                    <ClusterPin cities={cluster.cities} palette={palette} dark={dark} />
                </Marker>
            ))}

            <PickBar palette={palette} onClose={onClose} />
        </>
    );
};

// A speech-bubble pin: a city's name, or a cluster's flags and size.
const ClusterPin = ({ cities, palette, dark }: { cities: City[]; palette: Palette; dark: boolean }) => {
    const single = cities.length === 1;
    const names = cities.map((city) => city.name).join(", ");

    return (
        <Box
            role="button"
            aria-label={names}
            title={single ? undefined : names}
            sx={{
                "--marker-bg": palette.background,
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                height: 32,
                paddingLeft: single ? 1.5 : 1.25,
                paddingRight: single ? 1.5 : 0.75,
                borderRadius: 4,
                backgroundColor: "var(--marker-bg)",
                color: palette.text,
                boxShadow: "0 2px 6px rgba(0, 0, 0, 0.25)",
                fontSize: 14,
                fontWeight: 700,
                lineHeight: 1,
                whiteSpace: "nowrap",
                userSelect: "none",
                cursor: "pointer",
                // the dark map inverts its canvas container, markers included: undo it
                filter: dark ? "invert(1) hue-rotate(180deg)" : undefined,
                animation: "cities-map-pin-in 0.2s ease",
                "@keyframes cities-map-pin-in": {
                    from: { opacity: 0, transform: "scale(0.8)" },
                    to: { opacity: 1, transform: "scale(1)" },
                },
                "&::after": {
                    content: '""',
                    position: "absolute",
                    left: "50%",
                    bottom: -6,
                    marginLeft: "-6px",
                    borderLeft: "6px solid transparent",
                    borderRight: "6px solid transparent",
                    borderTop: "6px solid var(--marker-bg)",
                },
                "@media (hover: hover) and (pointer: fine)": {
                    "&:hover": { "--marker-bg": palette.hover },
                },
            }}
        >
            {single ? (
                cities[0].name
            ) : (
                <>
                    {[...new Set(cities.map(countryOf))].slice(0, 3).map((country) => (
                        <Flag key={country} country={country} size={18} />
                    ))}
                    <Box
                        component="span"
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: 22,
                            height: 22,
                            paddingX: 0.75,
                            borderRadius: 11,
                            backgroundColor: palette.count,
                            color: palette.countText,
                            fontSize: 12,
                        }}
                    >
                        {cities.length}
                    </Box>
                </>
            )}
        </Box>
    );
};

const PickBar = ({ palette, onClose }: { palette: Palette; onClose: () => void }) => {
    const { t } = useTranslation("Settings");

    return (
        <Box
            sx={{
                position: "fixed",
                left: "50%",
                bottom: "calc(24px + env(safe-area-inset-bottom))",
                transform: "translateX(-50%)",
                zIndex: 1200,
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                height: 44,
                paddingLeft: 2,
                paddingRight: 0.75,
                borderRadius: 5.5,
                backgroundColor: palette.background,
                color: palette.text,
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.3)",
                whiteSpace: "nowrap",
            }}
        >
            <LocationSearching sx={{ fontSize: 18 }} />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {t("pickOnMap")}
            </Typography>
            <Button
                size="small"
                onClick={onClose}
                sx={{
                    height: 32,
                    borderRadius: 4,
                    paddingX: 2,
                    fontWeight: 700,
                    color: "#ffffff",
                    backgroundColor: "#5f6368",
                    "&:hover": { backgroundColor: "#4a4d51" },
                }}
            >
                {t("showList")}
            </Button>
        </Box>
    );
};
