import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChristmasLastSeen, ChristmasPage, ChristmasVehicle } from "typings";

const LIVE_REFRESH = 15_000; // ms
const LAST_SEEN_REFRESH = 5 * 60_000; // ms

const getChristmas = async <T>(path: string, signal: AbortSignal): Promise<T> => {
    const res = await fetch(`${Gay.base}/api6.1/${path}`, { signal });
    if (!res.ok) throw new Error(String(res.status));

    return res.json();
};

export const christmasKey = (city: string, id: string) => `${city}/${id}`;

export const christmasPhotoUrl = (file: string) => `${Gay.base}/api6.1/christmasPhotos/${file}`;

export const useQueryChristmasPages = () =>
    useQuery({
        queryKey: ["christmas"],
        queryFn: ({ signal }) => getChristmas<ChristmasPage[]>("christmas", signal),
        refetchInterval: LIVE_REFRESH,
        staleTime: LIVE_REFRESH,
    });

export const useChristmasKeys = () => {
    const { data: pages } = useQueryChristmasPages();

    return useMemo(
        () =>
            new Set(
                (pages || []).flatMap((page) =>
                    page.vehicles.map((vehicle) => christmasKey(vehicle.city, vehicle.id)),
                ),
            ),
        [pages],
    );
};

export const useQueryChristmasPage = (page?: string) =>
    useQuery({
        queryKey: ["christmas", page],
        queryFn: ({ signal }) => getChristmas<ChristmasPage>(`christmas/${page}`, signal),
        enabled: !!page,
        refetchInterval: LIVE_REFRESH,
    });

export const useQueryChristmasLastSeen = (page?: string) =>
    useQuery({
        queryKey: ["christmasLastSeen", page],
        queryFn: ({ signal }) => getChristmas<ChristmasLastSeen[]>(`christmas/${page}/lastSeen`, signal),
        enabled: !!page,
        refetchInterval: LAST_SEEN_REFRESH,
        select: (rows) => Object.fromEntries(rows.map((row) => [christmasKey(row.city, row.id), row])),
    });

export const findLastSeen = (
    lastSeen: Record<string, ChristmasLastSeen> | undefined,
    vehicle: ChristmasVehicle,
) => lastSeen?.[christmasKey(vehicle.city, vehicle.id)];
