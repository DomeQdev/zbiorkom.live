import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Box, Button, Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import { ArrowBack, History, MyLocation } from "@mui/icons-material";
import useGoBack from "@/hooks/useGoBack";
import {
    christmasKey,
    findLastSeen,
    useQueryChristmasLastSeen,
    useQueryChristmasPages,
} from "@/hooks/useQueryChristmas";
import RouteTag from "@/map/RouteTag";
import { buildCitySuffix, vehicleLabel } from "@/util/tools";
import { EVehicle } from "typings";
import ChristmasLights from "./ChristmasLights";
import ChristmasTree from "./ChristmasTree";
import PhotoCarousel from "./PhotoCarousel";
import PhotoUpload from "./PhotoUpload";
import useChristmasVars from "./scheme";
import Snowfall from "./Snowfall";
import { lastSeenText } from "./status";
import VehicleChip from "./VehicleChip";

export default () => {
    const { city } = useParams();
    const navigate = useNavigate();
    const goBack = useGoBack();
    const { t } = useTranslation("Christmas");
    const vars = useChristmasVars();
    const { data: pages } = useQueryChristmasPages();
    const page = pages?.find((candidate) => candidate.cities.includes(city!));
    const { data: lastSeen } = useQueryChristmasLastSeen(page?.id);
    const [uploading, setUploading] = useState<string>();

    if (!page) return null;

    return (
        <Dialog
            open
            onClose={() => goBack()}
            fullWidth={window.innerWidth > 600}
            fullScreen={window.innerWidth <= 600}
            slotProps={{ paper: { className: "xmas-dialog", style: vars } }}
            sx={(theme) => ({
                "& .MuiDialog-paper": {
                    [theme.breakpoints.up("sm")]: {
                        height: "80%",
                    },
                },
            })}
        >
            <Snowfall density={1.6} />

            <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, zIndex: 1 }}>
                <IconButton onClick={() => goBack({ ignoreState: true })}>
                    <ArrowBack />
                </IconButton>
                {t("title")}
                <ChristmasTree sx={{ color: "var(--xmas-primary)" }} />
            </DialogTitle>

            <ChristmasLights
                bulbs={Math.round(Math.min(window.innerWidth, 600) / 36)}
                className="xmas-dialog-lights"
            />

            <DialogContent sx={{ padding: "4px 0 12px", zIndex: 1 }}>
                {[...page.vehicles]
                    .sort((a, b) => +!!b.position - +!!a.position)
                    .map((vehicle) => {
                        const key = christmasKey(vehicle.city, vehicle.id);
                        const seen = findLastSeen(lastSeen, vehicle);
                        const position = vehicle.position;
                        const live = `/${city}/vehicle/${encodeURIComponent(vehicle.id)}${buildCitySuffix(vehicle.city, city)}`;

                        return (
                            <div key={key} className="xmas-card xmas-dialog-card">
                                <PhotoCarousel
                                    vehicle={vehicle}
                                    onOpen={position ? () => navigate(live) : undefined}
                                    onAddPhoto={() => setUploading(key)}
                                />

                                <Box
                                    sx={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 1,
                                        padding: "14px 10px 6px",
                                    }}
                                >
                                    <span className="xmas-name" style={{ fontSize: 20 }}>
                                        {vehicle.name}
                                    </span>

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
                                        <span className="xmas-muted">{lastSeenText(seen, t)}</span>
                                    )}

                                    <div className="xmas-row" style={{ paddingTop: 6 }}>
                                        {position && (
                                            <Button
                                                className="xmas-button primary"
                                                startIcon={<MyLocation />}
                                                component={Link}
                                                to={live}
                                            >
                                                {t("followLive")}
                                            </Button>
                                        )}
                                        <Button
                                            className={"xmas-button" + (position ? "" : " primary")}
                                            startIcon={<History />}
                                            component={Link}
                                            to={`/swiateczne-pojazdy/${page.id}#${encodeURIComponent(vehicle.id)}`}
                                        >
                                            {t("history")}
                                        </Button>
                                    </div>
                                </Box>
                            </div>
                        );
                    })}
            </DialogContent>

            {uploading && (
                <PhotoUpload page={page} vehicle={uploading} onClose={() => setUploading(undefined)} />
            )}
        </Dialog>
    );
};
