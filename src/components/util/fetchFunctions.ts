import useBackendStore from "@/hooks/useBackendStore";
import { sessionUrl, waitForSession } from "./session";

export const version = import.meta.env.VITE_APP_VERSION.split(".").slice(0, 2).join(".");

export const getFromAPI = async <T>(
    city: string,
    endpoint: string,
    query: Record<string, any>,
    signal?: AbortSignal,
): Promise<T> => {
    const url = new URL(`${Gay.base}/api6.1/${city}/${endpoint}`);
    Object.entries(query).forEach(([key, value]) => {
        if (value) url.searchParams.append(key, String(value));
    });

    // an answer the backend names by X-Hash is kept and asked again with that hash: 304 means the kept one holds
    const keptKey = `hashed:${url}`;
    const kept: { hash: string; data: T } | null = JSON.parse(localStorage.getItem(keptKey) || "null");

    await waitForSession();

    let res = await fetch(sessionUrl(url.toString(), kept?.hash), { signal, credentials: "include" });
    if (res.status === 304 && kept) return kept.data;

    if (res.status === 400 && (await res.clone().json()).error === "INVALID_SESSION") {
        useBackendStore.setState({ session: null }); // the next request brings a new one
        res = await fetch(url.toString(), { signal, credentials: "include" });
    }

    const data: T = await res.json();
    const hash = res.headers.get("x-hash");

    if (hash) {
        try {
            localStorage.setItem(keptKey, JSON.stringify({ hash, data }));
        } catch {}
    }

    return data;
};

export const getFromCloudAPI = async <T>(
    endpoint: string,
    query: Record<string, any>,
    signal?: AbortSignal,
): Promise<T> => {
    const url = new URL(`${Gay.cloudBase}/${endpoint}`);
    Object.entries(query).forEach(([key, value]) => {
        if (value) url.searchParams.append(key, String(value));
    });

    return fetch(url.toString(), { signal }).then((res) => res.json());
};
