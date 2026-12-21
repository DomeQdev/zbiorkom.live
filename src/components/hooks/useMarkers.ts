import useFilterStore from "./useFilterStore";
import { useShallow } from "zustand/react/shallow";
import { useEffect, useState, useMemo } from "react";
import { useMap } from "@vis.gl/react-maplibre";
import { ERoute, Stop, Vehicle } from "typings";
import { useEventQuery } from "./useEventQuery";
import { decodeDots } from "@/util/tools";

const NO_VEHICLES: Vehicle[] = []; // one array, so that effects on it don't run each render

type Props = {
    city: string;
    moveBadge: () => void;
};

export default ({ city, moveBadge }: Props) => {
    const { current: map } = useMap();

    const [routes, tempRoutes, models, tempModels] = useFilterStore(
        useShallow((state) => [state.routes, state.tempRoutes, state.models, state.tempModels]),
    );

    const [mapState, setMapState] = useState<{ bounds: string; zoom: number }>();

    const updateMapState = () => {
        if (!map) return;
        const bounds = map.getBounds();
        const zoom = map.getZoom();
        if (bounds) {
            const boundsStr = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()].join(
                ",",
            );
            setMapState({ bounds: boundsStr, zoom });
        }
    };

    const isFiltering = tempRoutes.length > 0 || tempModels.length > 0;

    useEffect(() => {
        if (!map) return;

        if (!window.skipPadding) {
            map.flyTo({
                padding: {
                    top: 0,
                    right: 0,
                    bottom: 0,
                    left: 0,
                },
                duration: 0,
            });
        } else {
            window.skipPadding = false;
        }

        updateMapState();

        const onMove = (e: any) => {
            if (e.originalEvent) updateMapState();
        };

        map.on("moveend", onMove);

        return () => {
            map.off("moveend", onMove);
        };
    }, [map]);

    const endpoint = useMemo(() => {
        const params = new URLSearchParams();

        const activeRoutes = isFiltering ? tempRoutes : routes;
        const activeModels = isFiltering ? tempModels : models;

        const filterRoutes = activeRoutes.map((r) => r[ERoute.id]).join(",");
        const filterModels = activeModels.join(",");

        if (filterRoutes) params.set("filterRoutes", filterRoutes);
        if (filterModels) params.set("filterModels", filterModels);
        params.set("theme", "light");

        if (isFiltering) {
            return `mapFeatures/0/0,0,0,0/stream?${params}`;
        }

        if (!mapState) return null;
        return `mapFeatures/${mapState.zoom}/${mapState.bounds}/stream?${params}`;
    }, [isFiltering, mapState, routes, models, tempRoutes, tempModels]);

    const { data, initialData } = useEventQuery<
        {
            positions: Vehicle[];
            dots: string;
            bbox?: [number, number, number, number];
            attributions?: number[];
        },
        { stops: Stop[]; suggestedCity?: string; attributions?: number[] }
    >(city, endpoint || "", { enabled: !!endpoint, resetKey: city });

    const dots = useMemo(
        () => (data?.dots && data.bbox ? decodeDots(data.dots, data.bbox) : undefined),
        [data],
    );

    const attributions = useMemo(
        () => [...new Set([...(initialData?.attributions || []), ...(data?.attributions || [])])],
        [data?.attributions, initialData?.attributions],
    );

    useEffect(() => {
        if (data?.positions && data.positions.length === 0 && (routes.length || models.length)) {
            moveBadge();
        }
    }, [data, routes.length, models.length]);

    return {
        useDots: !!dots?.features.length,
        vehicles: data?.positions || NO_VEHICLES,
        isLoaded: !!data,
        dots,
        stops: initialData?.stops || [],
        geoJson: undefined,
        suggestedCity: initialData?.suggestedCity,
        attributions,
    };
};
