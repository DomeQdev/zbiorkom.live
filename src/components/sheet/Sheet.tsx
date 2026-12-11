import { BottomSheet, BottomSheetRef } from "react-spring-bottom-sheet-updated";
import { clearAllBodyScrollLocks } from "body-scroll-lock";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { SheetContentTypes } from "typings";
import useGoBack from "@/hooks/useGoBack";
import { Box } from "@mui/material";
import { useLocation } from "react-router-dom";

const FavoriteStopsHeader = lazy(() => import("./FavoriteStops/FavoriteStopsHeader"));
const FavoriteStopsContent = lazy(() => import("./FavoriteStops/FavoriteStopsContent"));

const FilterHeader = lazy(() => import("./Filter/FilterHeader"));
const FilterContent = lazy(() => import("./Filter/FilterContent"));

const RouteHeader = lazy(() => import("./Route/RouteHeader"));
const RouteContent = lazy(() => import("./Route/RouteContent"));

const StopHeader = lazy(() => import("./Stop/StopHeader"));
const StopContent = lazy(() => import("./Stop/StopContent"));

const TripHeader = lazy(() => import("./Trip/TripHeader"));
const TripContent = lazy(() => import("./Trip/TripContent"));

const MapStyleHeader = lazy(() => import("./MapStyle/MapStyleHeader"));
const MapStyleContent = lazy(() => import("./MapStyle/MapStyleContent"));

const getType = () => {
    const { pathname } = useLocation();

    if (pathname.includes("layers")) return "MapStyle";
    else if (pathname.includes("favoriteStops")) return "FavoriteStops";
    else if (pathname.includes("filter")) return "Filter";
    else if (pathname.includes("route/")) return "Route";
    else if (pathname.includes("stop/") || pathname.includes("station/")) return "Stop";
    else if (pathname.includes("vehicle/") || pathname.includes("trip/")) return "Trip";
    else return null;
};

export default () => {
    const [closing, setClosing] = useState<boolean>(false);
    const sheetRef = useRef<BottomSheetRef>(null);
    const goBack = useGoBack();

    const type = getType();
    const blocking = type === "Filter" || type === "FavoriteStops" || type === "MapStyle";

    useEffect(() => {
        sheetRef.current?.snapTo(0);

        if (type && !blocking) {
            const overlay = document.querySelector<HTMLElement>("[data-rsbs-overlay]");
            overlay?.focus({ preventScroll: true });
        }
    }, [type]);

    // the sheet locks body scroll while open and never unlocks it when unmounted open,
    // so leaving the map from a sheet (e.g. back to /swiateczne-pojazdy) froze the page
    useEffect(() => clearAllBodyScrollLocks, []);

    return (
        <BottomSheet
            open={!!type}
            style={
                {
                    "--rsbs-handle-bg": "color-mix(in srgb, currentColor 40%, transparent)",
                    color: "var(--mui-palette-text-primary)",
                    position: "absolute",
                    zIndex: 1299,
                } as React.CSSProperties
            }
            snapPoints={({ maxHeight }) =>
                blocking ? [maxHeight / 1.8] : [maxHeight / 1.5, maxHeight / 2, maxHeight / 3]
            }
            defaultSnap={1}
            blocking={blocking}
            onDismiss={() => {
                if (!closing) {
                    setClosing(true);
                    goBack();
                    setTimeout(() => setClosing(false), 100);
                }
            }}
            header={<Suspense>{renderHeader(type)}</Suspense>}
            data-body-scroll-lock-ignore
            ref={sheetRef}
        >
            <Box
                sx={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                }}
            >
                <Suspense fallback={<p>&nbsp;</p>}>{renderContent(type)}</Suspense>
            </Box>
            <p>&nbsp;</p>
        </BottomSheet>
    );
};

const renderHeader = (type: SheetContentTypes) => {
    if (type === "FavoriteStops") return <FavoriteStopsHeader />;
    else if (type === "Filter") return <FilterHeader />;
    else if (type === "Route") return <RouteHeader />;
    else if (type === "Stop") return <StopHeader />;
    else if (type === "Trip") return <TripHeader />;
    else if (type === "MapStyle") return <MapStyleHeader />;
};

const renderContent = (type: SheetContentTypes) => {
    if (type === "FavoriteStops") return <FavoriteStopsContent />;
    else if (type === "Filter") return <FilterContent />;
    else if (type === "Route") return <RouteContent />;
    else if (type === "Stop") return <StopContent />;
    else if (type === "Trip") return <TripContent />;
    else if (type === "MapStyle") return <MapStyleContent />;
    else return <p />;
};
