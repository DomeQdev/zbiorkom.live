import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Box, Button, ButtonBase } from "@mui/material";
import { ExpandMore, History, MyLocation, OpenInNew } from "@mui/icons-material";
import {
    useQueryExecutionAutocomplete,
    useQueryExecutionDates,
    useQueryExecutions,
} from "@/hooks/useQueryExecutions";
import RouteTag from "@/map/RouteTag";
import Execution from "@/pages/Executions/Execution";
import DayPicker from "@/ui/DayPicker";
import { buildCitySuffix, vehicleLabel } from "@/util/tools";
import { ChristmasLastSeen, ChristmasVehicle, EExecution, ERoute, EVehicle } from "typings";
import PhotoCarousel from "./PhotoCarousel";
import { lastSeenText } from "./status";
import VehicleChip from "./VehicleChip";

const HISTORY_DAYS = 7;
const HISTORY_TRIPS = 3; // shown before "show all"

type Props = {
    vehicle: ChristmasVehicle;
    lastSeen?: ChristmasLastSeen;
    mapCity: string;
    onAddPhoto: () => void;
};

export default ({ vehicle, lastSeen, mapCity, onAddPhoto }: Props) => {
    const { t, i18n } = useTranslation("Christmas");
    const [historyOpen, setHistoryOpen] = useState(false);
    const fleetKey = vehicle.id.slice(vehicle.id.indexOf(":") + 1); // dispatches keep the id without its type

    const { data: dates } = useQueryExecutionDates({
        city: vehicle.city,
        vehicle: fleetKey,
        enabled: historyOpen,
    });
    const days = Array.isArray(dates) ? dates.slice(0, HISTORY_DAYS) : []; // an error answers with an object
    const [day, setDay] = useState("");
    const { data: trips } = useQueryExecutions({
        city: vehicle.city,
        vehicle: fleetKey,
        date: day,
        enabled: historyOpen && !!day,
    });

    const [allTrips, setAllTrips] = useState(false);
    const shownTrips = (Array.isArray(trips) ? trips : []).slice(0, allTrips ? undefined : HISTORY_TRIPS);

    const { data: autocomplete } = useQueryExecutionAutocomplete(vehicle.city);
    const routes = useMemo(
        () => new Map((autocomplete?.routes ?? []).map((candidate) => [candidate[ERoute.id], candidate])),
        [autocomplete],
    );

    const position = vehicle.position;
    const live = `/${mapCity}/vehicle/${encodeURIComponent(vehicle.id)}${buildCitySuffix(vehicle.city, mapCity)}`;

    return (
        <Box component="section" id={encodeURIComponent(vehicle.id)} className="xmas-section">
            <span className="xmas-section-title">{vehicle.name}</span>

            <div className="xmas-group">
                <div className="xmas-segment photo">
                    <PhotoCarousel vehicle={vehicle} onAddPhoto={onAddPhoto} />
                </div>

                <div className="xmas-segment info">
                    <div className="xmas-row">
                        <VehicleChip city={vehicle.city} id={vehicle.id} />
                        <span className="xmas-muted">{vehicle.model}</span>
                    </div>

                    {position ? (
                        <div className="xmas-row">
                            <RouteTag
                                route={position[EVehicle.route]}
                                brigade={vehicleLabel(position) || undefined}
                            />
                            <b>{vehicle.headsign}</b>
                        </div>
                    ) : (
                        <span className="xmas-muted">{lastSeenText(lastSeen, t)}</span>
                    )}

                    <div className="xmas-button-group">
                        <ButtonBase
                            className="primary"
                            component={Link}
                            to={position ? live : `/${mapCity}/christmas`}
                        >
                            <MyLocation />
                            {position ? t("followLive") : t("onMap")}
                        </ButtonBase>
                        <ButtonBase
                            className={historyOpen ? "selected" : ""}
                            onClick={() => setHistoryOpen((open) => !open)}
                        >
                            <History />
                            {t("history")}
                        </ButtonBase>
                    </div>
                </div>

                {historyOpen && (
                    <div className="xmas-segment history">
                        {days.length ? (
                            <>
                                <DayPicker
                                    value={day}
                                    setValue={setDay}
                                    days={days.map((date) => ({
                                        valueDate: date,
                                        displayDate: new Date(`${date}T12:00:00`).toLocaleDateString(
                                            i18n.language,
                                            { day: "2-digit", month: "2-digit" },
                                        ),
                                        dayOfWeek: new Date(`${date}T12:00:00`).toLocaleDateString(
                                            i18n.language,
                                            { weekday: "long" },
                                        ),
                                    }))}
                                />

                                {shownTrips.map((trip) => (
                                    <Execution
                                        key={trip[EExecution.trip]}
                                        execution={trip}
                                        route={routes.get(trip[EExecution.route])}
                                        city={vehicle.city}
                                        date={day}
                                    />
                                ))}

                                {Array.isArray(trips) && trips.length > shownTrips.length && (
                                    <Button
                                        className="xmas-button"
                                        endIcon={<ExpandMore />}
                                        onClick={() => setAllTrips(true)}
                                        sx={{ display: "flex", marginX: "auto", marginY: 1 }}
                                    >
                                        {t("allTrips", { count: trips.length })}
                                    </Button>
                                )}
                            </>
                        ) : (
                            <span className="xmas-muted">{t("noHistory")}</span>
                        )}

                        <Button
                            variant="text"
                            endIcon={<OpenInNew />}
                            href={`https://archiwum.zbiorkom.live/${vehicle.city}/${day ? `${day}/` : ""}vehicle/${encodeURIComponent(vehicle.id)}`}
                            target="_blank"
                            rel="noreferrer"
                            sx={{ display: "flex", marginX: "auto", marginY: 0.5 }}
                        >
                            {t("archive")}
                        </Button>
                    </div>
                )}
            </div>
        </Box>
    );
};
