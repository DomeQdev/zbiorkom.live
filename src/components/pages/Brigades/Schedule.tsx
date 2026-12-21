import { useEffect, useMemo, useRef, useState } from "react";
import Sticky from "@/ui/Sticky";
import { Box, DialogContent, DialogTitle, IconButton, Skeleton, Typography } from "@mui/material";
import { ArrowBack, Dangerous, Share } from "@mui/icons-material";
import { Trans, useTranslation } from "react-i18next";
import RouteTag from "@/map/RouteTag";
import useGoBack from "@/hooks/useGoBack";
import { EBrigadeRef, ETrip, ERoute, Route } from "typings";
import RouteChip from "@/ui/RouteChip";
import TripComponent from "./BrigadeTrip";
import BrigadeTripTag from "./BrigadeTripTag";
import MultilineAlert from "./MultilineAlert";
import Helm from "@/util/Helm";
import ScrollButton from "./ScrollButton";
import Alert from "@/ui/Alert";
import { share, msToTime, getCityTimezone } from "@/util/tools";
import DayPicker from "@/ui/DayPicker";
import useSearchState from "@/hooks/useSearchState";
import { getBrigadeDays, useQueryBrigade } from "@/hooks/useQueryBrigades";

type Props = {
    city: string;
    route?: Route;
    brigade?: string;
};

export default ({ city, route, brigade }: Props) => {
    const [showScroll, setShowScroll] = useState<"up" | "down" | false>(false);
    const [filteredRoutes, setFilteredRoutes] = useState<string[]>([]);
    const [date, setDate] = useSearchState("date");

    const scrollContainer = useRef<HTMLDivElement | null>(null);
    const elementRef = useRef<HTMLDivElement | null>(null);
    const listRef = useRef<HTMLDivElement | null>(null);

    const { t, i18n } = useTranslation(["Vehicle", "Brigades"]);
    const goBack = useGoBack();

    const { data: trips } = useQueryBrigade({ city, route: route?.[ERoute.id], brigade, date });

    const [routes, routeKeys] = useMemo(() => {
        const routeKeys = new Set<string>();
        const routes: Route[] = [];

        for (const trip of trips || []) {
            const r = trip[ETrip.route];

            if (!routeKeys.has(r[ERoute.id])) {
                routeKeys.add(r[ERoute.id]);
                routes.push(r);
            }
        }

        return [routes, Array.from(routeKeys).sort()] as const;
    }, [trips]);

    const [filteredTrips, currentTripIndex, actualFilteredRoutes] = useMemo(() => {
        const filteredTrips = [];
        let currentTripIndex = -1;

        for (const trip of trips || []) {
            if (filteredRoutes.length && !filteredRoutes.includes(trip[ETrip.route][ERoute.id])) {
                continue;
            }

            filteredTrips.push(trip);
        }

        if (currentTripIndex === -1 && filteredTrips.length) {
            currentTripIndex = filteredTrips.findIndex(
                (trip) =>
                    !!trip[ETrip.lastStop] &&
                    !!trip[ETrip.firstStop] &&
                    trip[ETrip.lastStop]![1] > Date.now() &&
                    trip[ETrip.firstStop]![1] <= Date.now() + 2 * 60 * 60 * 1000,
            );
        }

        const actualFilteredRoutes = filteredRoutes.length ? filteredRoutes : routeKeys;

        return [filteredTrips, currentTripIndex, actualFilteredRoutes] as const;
    }, [trips, filteredRoutes, routeKeys]);

    const next7days = useMemo(
        () => getBrigadeDays(i18n.language, getCityTimezone(city)),
        [i18n.language, city],
    );

    const brigadeName = trips?.[0]?.[ETrip.brigade]?.[EBrigadeRef.name] || undefined;

    const firstTrip = trips?.[0];
    const titleTag = !route ? null : firstTrip && !brigadeName ? (
        <BrigadeTripTag
            route={firstTrip[ETrip.route]}
            direction={firstTrip[ETrip.direction]!}
            start={firstTrip[ETrip.firstStop]![1]}
            fontSize="0.8em"
        />
    ) : (
        <RouteTag route={route} brigade={brigadeName} fontSize="0.8em" />
    );

    const updateScroll = () => {
        if (!listRef.current?.children.length || currentTripIndex === -1) return setShowScroll(false);

        const currentTrip = listRef.current.children[currentTripIndex];
        const rect = currentTrip.getBoundingClientRect();
        const isAbove = rect.top < 0;
        const isBelow = rect.bottom > window.innerHeight;

        if (isAbove) setShowScroll("up");
        else if (isBelow) setShowScroll("down");
        else setShowScroll(false);
    };

    useEffect(() => {
        updateScroll();
    }, [trips, listRef]);

    return (
        <>
            {route && brigadeName && (
                <Helm
                    variable="brigadeSchedule"
                    dictionary={{ route: route[ERoute.name], brigade: brigadeName }}
                />
            )}

            <Sticky scrollContainer={scrollContainer} element={elementRef}>
                {(percent) => (
                    <DialogTitle
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            boxShadow:
                                percent > 0.5
                                    ? "0 1px 10px 0 rgba(0, 0, 0, 0.12), 0 2px 4px -1px rgba(0, 0, 0, 0.2)"
                                    : undefined,
                            transition: "box-shadow .3s",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <IconButton onClick={() => goBack({ ignoreState: true })}>
                                <ArrowBack />
                            </IconButton>
                            <span
                                style={{
                                    opacity: percent,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    flexWrap: "wrap",
                                }}
                            >
                                <Trans i18nKey="brigadeSchedule" ns="Brigades">
                                    {titleTag ?? "&nbsp;"}
                                </Trans>
                            </span>
                        </div>
                        <IconButton onClick={() => share(window.location.href)}>
                            <Share />
                        </IconButton>
                    </DialogTitle>
                )}
            </Sticky>

            <DialogContent
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.3,
                    p: 2,
                    minHeight: !trips ? "100%" : undefined,
                    pointerEvents: !trips ? "none" : undefined,
                    overflow: !trips ? "hidden" : undefined,
                }}
                ref={scrollContainer}
                onScroll={updateScroll}
            >
                <Typography
                    variant="h5"
                    fontWeight="500"
                    ref={elementRef}
                    sx={{
                        padding: "16px",
                        marginBottom: "12px",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                    }}
                >
                    <Trans i18nKey="brigadeSchedule" ns="Brigades">
                        {titleTag ?? (
                            <Skeleton variant="rectangular" width={56} height={28} sx={{ borderRadius: 1 }} />
                        )}
                    </Trans>
                </Typography>

                <DayPicker value={date} setValue={setDate} days={next7days} />

                {routeKeys.length > 1 && (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            flexDirection: "row",
                            flexWrap: "wrap",
                            borderRadius: 2,
                            margin: 1,
                            gap: 1,
                        }}
                    >
                        {routes.map((route) => {
                            const routeId = route[ERoute.id];

                            return (
                                <RouteChip
                                    route={route}
                                    key={`route${routeId}`}
                                    style={{
                                        opacity: actualFilteredRoutes?.includes(routeId) ? 1 : 0.5,
                                    }}
                                    onClick={() => {
                                        setFilteredRoutes((prev) => {
                                            if (prev?.includes(routeId)) {
                                                return prev.filter((r) => r !== routeId);
                                            } else {
                                                return [...(prev || []), routeId];
                                            }
                                        });
                                    }}
                                />
                            );
                        })}
                    </Box>
                )}

                {routeKeys.length > 1 && <MultilineAlert />}

                <div ref={listRef}>
                    {filteredTrips && (
                        <>
                            {filteredTrips.map((trip, i) => {
                                let breakTime: string | false = false,
                                    routeChange: string | false = false;

                                const nextTrip = filteredTrips[i + 1];
                                if (nextTrip) {
                                    const nextFirstStop = nextTrip[ETrip.firstStop];
                                    const lastStop = trip[ETrip.lastStop];

                                    if (nextFirstStop && lastStop) {
                                        breakTime = msToTime(nextFirstStop[1] - lastStop[1]);
                                    }

                                    if (trip[ETrip.route][ERoute.id] !== nextTrip[ETrip.route][ERoute.id]) {
                                        routeChange = nextTrip[ETrip.route][ERoute.name];
                                    }
                                }

                                return (
                                    <div key={trip[ETrip.id]}>
                                        <TripComponent
                                            trip={trip}
                                            isActive={currentTripIndex === i}
                                            showRoute={routeKeys.length > 1}
                                        />

                                        {breakTime !== false && (
                                            <span className="breakTime">
                                                {breakTime
                                                    ? t("breakTime", { time: breakTime, ns: "Vehicle" })
                                                    : t("noBreak", { ns: "Vehicle" })}
                                                {routeChange &&
                                                    ` • ${t("routeChange", { route: routeChange, ns: "Vehicle" })}`}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </>
                    )}
                </div>

                {!trips &&
                    new Array(7)
                        .fill(0)
                        .map<React.ReactNode>((_, i) => (
                            <Skeleton
                                key={`skelet-${i}`}
                                variant="rectangular"
                                sx={{ borderRadius: 2, height: 97 }}
                            />
                        ))
                        .reduce((prev, curr, i) => [
                            prev,
                            <Skeleton key={`skelet${i}`} variant="text" width={98} sx={{ marginLeft: 2 }} />,
                            curr,
                        ])}

                {trips && !trips.length && (
                    <Alert Icon={Dangerous} title={t("noDuty", { ns: "Brigades" })} color="error" />
                )}

                <ScrollButton
                    scrollType={showScroll}
                    color={route?.[ERoute.color] || "#000"}
                    onClick={() => {
                        listRef.current?.children[currentTripIndex]?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                        });
                    }}
                />
            </DialogContent>
        </>
    );
};
