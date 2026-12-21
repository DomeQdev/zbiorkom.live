import {
    Box,
    DialogContent,
    DialogTitle,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Skeleton,
    Typography,
} from "@mui/material";
import { memo, useMemo, useRef } from "react";
import useGoBack from "@/hooks/useGoBack";
import { ArrowBack, Dangerous } from "@mui/icons-material";
import { Link, useParams } from "react-router-dom";
import RouteTag from "@/map/RouteTag";
import BrigadeTrips from "./BrigadeTrips";
import { Trans, useTranslation } from "react-i18next";
import Sticky from "@/ui/Sticky";
import Helm from "@/util/Helm";
import { Brigade, EBrigade, EBrigadeListTrip, EBrigadeRef, ERoute } from "typings";
import { getBrigadeDays, useQueryBrigadeList } from "@/hooks/useQueryBrigades";
import { getCityFromUrl, getCityTimezone, getTime } from "@/util/tools";
import { useQueryRouteGraph } from "@/hooks/useQueryRoutes";
import useSearchState from "@/hooks/useSearchState";
import DayPicker from "@/ui/DayPicker";
import Alert from "@/ui/Alert";

export default memo(() => {
    const scrollContainer = useRef<HTMLDivElement | null>(null);
    const elementRef = useRef<HTMLDivElement | null>(null);
    const [date, setDate] = useSearchState("date");
    const { t, i18n } = useTranslation("Brigades");
    const { city, route } = useParams();
    const goBack = useGoBack();

    const next7days = useMemo(
        () => getBrigadeDays(i18n.language, getCityTimezone(city)),
        [i18n.language, city],
    );

    const routeCity = getCityFromUrl(city);
    const { data: brigades } = useQueryBrigadeList({ city: routeCity, route, date });
    const { data: routeData } = useQueryRouteGraph({ city: routeCity, route: route! });

    const displayBrigades = !!(brigades && routeData);

    // brigades without a name come in no order a rider knows, so by when each one sets off
    const sortedBrigades = useMemo(() => {
        if (!brigades?.every((brigade) => !brigade[EBrigade.brigade][EBrigadeRef.name]))
            return brigades ?? [];

        const start = (brigade: Brigade) => brigade[EBrigade.trips][0][EBrigadeListTrip.start];
        return [...brigades].sort((a, b) => start(a) - start(b));
    }, [brigades]);

    return (
        <>
            {routeData && (
                <Helm
                    variable="brigadeSelect"
                    dictionary={{
                        route: routeData.route[ERoute.name],
                    }}
                />
            )}

            <Sticky scrollContainer={scrollContainer} element={elementRef}>
                {(percent) => (
                    <DialogTitle
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            boxShadow:
                                percent > 0.5
                                    ? "0 1px 10px 0 rgba(0, 0, 0, 0.12), 0 2px 4px -1px rgba(0, 0, 0, 0.2)"
                                    : undefined,
                            transition: "box-shadow .3s",
                        }}
                        variant="body1"
                    >
                        <IconButton onClick={() => goBack({ ignoreState: true })}>
                            <ArrowBack />
                        </IconButton>
                        <span
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                opacity: percent,
                                flexWrap: "wrap",
                            }}
                        >
                            {routeData ? (
                                <Trans i18nKey="selectBrigade" ns="Brigades">
                                    <RouteTag route={routeData.route} />
                                </Trans>
                            ) : (
                                "&nbsp;"
                            )}
                        </span>
                    </DialogTitle>
                )}
            </Sticky>

            <DialogContent
                sx={{
                    p: 0,
                    pointerEvents: !brigades ? "none" : undefined,
                    overflow: !brigades ? "hidden" : undefined,
                }}
                ref={scrollContainer}
            >
                <Typography
                    variant="h5"
                    fontWeight="500"
                    ref={elementRef}
                    sx={{
                        padding: "16px",
                        marginBottom: "16px",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                    }}
                >
                    <Trans i18nKey="selectBrigade" ns="Brigades">
                        {routeData ? (
                            <RouteTag route={routeData.route} fontSize="0.8em" />
                        ) : (
                            <Skeleton variant="rectangular" width={56} height={28} sx={{ borderRadius: 1 }} />
                        )}
                    </Trans>
                </Typography>

                <DayPicker value={date} setValue={setDate} days={next7days} />

                <List
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.25,
                        margin: 2,
                        padding: 0,
                        "& .MuiListItemButton-root": {
                            borderRadius: 0,
                            backgroundColor: "background.paper",
                            "& .MuiListItemText-primary": {
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                "& span": {
                                    backgroundColor: routeData?.route[ERoute.color],
                                    color: "hsla(0, 0%, 100%, 0.7)",
                                    fontSize: "1rem",
                                    fontWeight: "bold",
                                    borderRadius: 1,
                                    px: 2,
                                    flexShrink: 0,
                                },
                                "& p": {
                                    color: "text.secondary",
                                },
                            },
                        },
                        "& .MuiListItemButton-root:first-of-type": {
                            borderTopLeftRadius: 16,
                            borderTopRightRadius: 16,
                        },
                        "& .MuiListItemButton-root:last-child": {
                            borderBottomLeftRadius: 16,
                            borderBottomRightRadius: 16,
                        },
                    }}
                >
                    {displayBrigades &&
                        sortedBrigades.map((brigade) => {
                            const [, name, id] = brigade[EBrigade.brigade];
                            const summary = (
                                <Typography color="text.secondary">
                                    {[
                                        t("trips", { count: brigade[EBrigade.numberOfTrips] }),
                                        // Split shifts come back as several periods, so each
                                        // one gets its own range instead of a single span.
                                        brigade[EBrigade.runningHours]
                                            .map(([start, end]) => `${getTime(start)} – ${getTime(end)}`)
                                            .join(", "),
                                    ].join(" · ")}
                                </Typography>
                            );

                            return (
                                <ListItemButton
                                    key={id}
                                    component={Link}
                                    to={
                                        `${id}?date=${date}` +
                                        (routeCity === city ? "" : `&city=${encodeURIComponent(routeCity)}`)
                                    }
                                >
                                    {name ? (
                                        <ListItemText
                                            primary={
                                                <>
                                                    <span>{name}</span>
                                                    {summary}
                                                </>
                                            }
                                        />
                                    ) : (
                                        <Box sx={{ flex: 1, minWidth: 0, paddingTop: 1, paddingBottom: 0.5 }}>
                                            <BrigadeTrips trips={brigade[EBrigade.trips]} />
                                            <Box sx={{ marginTop: 0.75 }}>{summary}</Box>
                                        </Box>
                                    )}
                                </ListItemButton>
                            );
                        })}

                    {displayBrigades && !brigades?.length && <Alert Icon={Dangerous} title={t("noDuty")} />}

                    {!displayBrigades &&
                        new Array(5).fill(0).map((_, i) => (
                            <Skeleton
                                key={i}
                                variant="rectangular"
                                height={48}
                                sx={{
                                    borderTopLeftRadius: i === 0 ? 16 : 0,
                                    borderTopRightRadius: i === 0 ? 16 : 0,
                                    borderBottomLeftRadius: i === 4 ? 16 : 0,
                                    borderBottomRightRadius: i === 4 ? 16 : 0,
                                }}
                            />
                        ))}
                </List>
            </DialogContent>
        </>
    );
});
