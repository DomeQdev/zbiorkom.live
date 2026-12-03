import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import i18n from "i18next";
import { I18nextProvider, useTranslation } from "react-i18next";
import { Box, ButtonBase, IconButton } from "@mui/material";
import { ArrowBack, Map as MapIcon } from "@mui/icons-material";
import {
    christmasKey,
    christmasPhotoUrl,
    findLastSeen,
    useQueryChristmasLastSeen,
    useQueryChristmasPage,
    useQueryChristmasPages,
} from "@/hooks/useQueryChristmas";
import ChristmasLights from "./ChristmasLights";
import ChristmasVehicleSection from "./ChristmasVehicleSection";
import PhotoUpload from "./PhotoUpload";
import useChristmasVars from "./scheme";
import Snowfall from "./Snowfall";

const polish = i18n.cloneInstance({ lng: "pl" }); // the page has no translation, whatever the app speaks

const ChristmasPage = () => {
    const { page: pageId } = useParams();
    const { t } = useTranslation("Christmas");
    const vars = useChristmasVars();
    const { data: pages } = useQueryChristmasPages();
    const { data: page, isError } = useQueryChristmasPage(pageId || pages?.[0]?.id);
    const { data: lastSeen } = useQueryChristmasLastSeen(page?.id);
    const [uploadFor, setUploadFor] = useState<string>();

    const mapCity = page?.cities[0] || "warsaw";
    const sharePhoto = page?.vehicles.find((vehicle) => vehicle.photos.length)?.photos[0];

    useEffect(() => {
        // a dialog opened while the map's sheet was still closing remembers the sheet's scroll lock
        // and puts it back when it unmounts, which left this page unscrollable
        document.body.style.overflow = "";
        document.body.classList.add("xmas-body");
        return () => document.body.classList.remove("xmas-body");
    }, []);

    return (
        <Box
            style={vars}
            sx={{ minHeight: "100vh", backgroundColor: "var(--xmas-bg)", color: "var(--xmas-text)" }}
        >
            <title>{`${t("title")} ${page?.name || ""} – zbiorkom.live`}</title>
            <meta name="description" content={t("lead")} />
            <meta property="og:title" content={`${t("title")} ${page?.name || ""} – zbiorkom.live`} />
            <meta property="og:description" content={t("lead")} />
            {sharePhoto && <meta property="og:image" content={christmasPhotoUrl(sharePhoto.file)} />}

            <Box component="header" sx={{ position: "relative", overflow: "hidden" }}>
                <Snowfall density={1.2} />
                <ChristmasLights
                    bulbs={Math.round(Math.min(window.innerWidth, 1200) / 40)}
                    className="xmas-page-lights"
                />

                <Box sx={{ position: "relative", maxWidth: 640, marginX: "auto", padding: "40px 16px 24px" }}>
                    <IconButton className="xmas-round" component={Link} to={`/${mapCity}`}>
                        <ArrowBack />
                    </IconButton>

                    <Box
                        component="h1"
                        sx={{
                            margin: "20px 0 0",
                            fontSize: { xs: 34, md: 44 },
                            fontWeight: 800,
                            lineHeight: 1.1,
                            "& span": { display: "block", color: "var(--xmas-primary)" },
                        }}
                    >
                        {t("title")}
                        <span>{isError ? t("pageNotFound") : page?.name}</span>
                    </Box>
                </Box>
            </Box>

            {page && (
                <Box
                    component="main"
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 3,
                        maxWidth: 640,
                        marginX: "auto",
                        padding: "0 16px 48px",
                    }}
                >
                    {page.vehicles.map((vehicle) => (
                        <ChristmasVehicleSection
                            key={christmasKey(vehicle.city, vehicle.id)}
                            vehicle={vehicle}
                            lastSeen={findLastSeen(lastSeen, vehicle)}
                            mapCity={mapCity}
                            onAddPhoto={() => setUploadFor(christmasKey(vehicle.city, vehicle.id))}
                        />
                    ))}

                    <section className="xmas-section">
                        <span className="xmas-section-title">zbiorkom.live</span>

                        <div className="xmas-group">
                            <div className="xmas-segment info">
                                <span className="xmas-name">{t("appTitle")}</span>
                                <span className="xmas-muted">{t("appText")}</span>

                                <div className="xmas-button-group">
                                    <ButtonBase
                                        className="primary"
                                        component={Link}
                                        to={`/${mapCity}/christmas`}
                                    >
                                        <MapIcon />
                                        {t("openMap")}
                                    </ButtonBase>
                                </div>
                            </div>
                        </div>
                    </section>
                </Box>
            )}

            {page && uploadFor && (
                <PhotoUpload page={page} vehicle={uploadFor} onClose={() => setUploadFor(undefined)} />
            )}
        </Box>
    );
};

export default () => (
    <I18nextProvider i18n={polish}>
        <ChristmasPage />
    </I18nextProvider>
);
