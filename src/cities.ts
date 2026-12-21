import { City } from "./typings";

export const DEFAULT_TIMEZONE = "Europe/Warsaw";
export const DEFAULT_LOCATION: City["location"] = [21.0122, 52.2297];

const REQUEST_TIMEOUT = 10_000; // ms
const CONNECTIVITY_TIMEOUT = 5_000; // ms
const CONNECTIVITY_CHECK_URL = "https://www.gstatic.com/generate_204";

export type BackendErrorKind = "network" | "server" | "unknown";

export class BackendError extends Error {
    constructor(public kind: BackendErrorKind) {
        super(kind);
        this.name = "BackendError";
    }
}

const cities: Record<string, City> = {};
export const cityList: City[] = [];

const timedFetch = (url: string, timeout: number, init?: RequestInit) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    return fetch(url, { ...init, signal: controller.signal, cache: "no-store" }).finally(() =>
        clearTimeout(timer),
    );
};

// Tells a dead backend apart from a dead connection — the probe is opaque (no-cors), so it only
// says whether anything at all left the device.
export const isOnline = async (): Promise<boolean> => {
    if (navigator.onLine === false) return false;

    try {
        await timedFetch(CONNECTIVITY_CHECK_URL, CONNECTIVITY_TIMEOUT, { mode: "no-cors" });
        return true;
    } catch {
        return false;
    }
};

const CACHE_KEY = "citiesCache:v6";

let citiesHash = ""; // of the list in hand, so the handshake sends one only when it has changed

const applyCities = (list: any[]) => {
    for (const id of Object.keys(cities)) delete cities[id];
    cityList.length = 0;

    for (const c of list) {
        const city: City = {
            id: c.id,
            name: c.name,
            description: c.description,
            category: c.category,
            location: c.location,
            timezone: c.timezone || DEFAULT_TIMEZONE,
            agencies: c.agencies,
            virtual: c.virtual,
        };

        cities[c.id] = city;
        cityList.push(city);
    }
};

export const loadCachedCities = (): boolean => {
    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
        if (!cached?.hash || !cached.cities?.length) return false;

        applyCities(cached.cities);
        citiesHash = cached.hash;
        return true;
    } catch {
        return false;
    }
};

// the handshake: refreshes the city list if it has changed and returns a new session
export const loadCities = async (): Promise<string> => {
    let res: Response;

    try {
        res = await timedFetch(`${Gay.base}/api6.1?h=${citiesHash}`, REQUEST_TIMEOUT);
    } catch {
        throw new BackendError((await isOnline()) ? "server" : "network");
    }

    let data: { hash: string; cities?: any[]; session: string; error?: string };

    try {
        data = await res.json();
    } catch {
        throw new BackendError("server");
    }

    if (data.error || !res.ok || (!data.cities?.length && !cityList.length)) throw new BackendError("server");

    if (data.cities?.length) {
        applyCities(data.cities);
        citiesHash = data.hash;

        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ hash: data.hash, cities: data.cities }));
        } catch {}
    }

    return data.session;
};

export default cities;
