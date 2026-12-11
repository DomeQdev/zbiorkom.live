import { Logo } from "@/ui/Icon";
import { Dialog, DialogContent, DialogTitle, Fade, Typography } from "@mui/material";
import { LeftParticles, RightParticles } from "./Particles";
import { cityList } from "cities";
import { forwardRef, useState } from "react";
import { TransitionProps } from "@mui/material/transitions";
import { useTranslation } from "react-i18next";
import CitySelect from "./CitySelect";
import useBackendStore from "@/hooks/useBackendStore";
import { useMap } from "@vis.gl/react-maplibre";
import { useNavigate } from "react-router-dom";
import { useIsDark } from "@/hooks/useThemeStore";

const palettes = {
    dark: {
        paper: "#292a2d",
        text: "#e3e3e3",
        accent: "#cdeda3",
        row: "#333",
        rowHover: "#444",
        chip: "#292a2d",
        chipAlt: "#444",
        sub: "#c4c7c5",
        starBg: "#534600",
        starFg: "#f8e287",
        glow: "0 0 16px",
    },
    light: {
        paper: "#ffffff",
        text: "#1b1c1a",
        accent: "#2d6a31",
        row: "#f1f3ee",
        rowHover: "#e3e7df",
        chip: "#ffffff",
        chipAlt: "#dde1d9",
        sub: "#444746",
        starBg: "#ffe9a0",
        starFg: "#5a4600",
        glow: "0 0 0",
    },
};

export default () => {
    const { t } = useTranslation("Settings");
    const ready = useBackendStore((state) => state.status === "ready");
    const [open, setOpen] = useState(true);
    const { current: map } = useMap();
    const navigate = useNavigate();
    const p = palettes[useIsDark() ? "dark" : "light"];
    const color = p.accent;

    return (
        <Dialog
            open={open && ready}
            fullWidth
            slots={{
                transition: forwardRef(
                    (
                        props: TransitionProps & { children: React.ReactElement<any, any> },
                        ref: React.Ref<unknown>,
                    ) => {
                        return <Fade style={{ transitionDelay: "50ms" }} ref={ref} {...props} />;
                    },
                ),
            }}
            sx={{
                zIndex: 5001,
                "& .MuiDialog-container": {
                    height: undefined,
                    overflow: "visible",
                },
                "& .MuiDialog-paper": {
                    overflow: "visible",
                    position: "relative",
                    backgroundColor: p.paper,
                    color: p.text,
                    "--c-row": p.row,
                    "--c-row-hover": p.rowHover,
                    "--c-chip": p.chip,
                    "--c-chip-alt": p.chipAlt,
                    "--c-sub": p.sub,
                    "--c-star-bg": p.starBg,
                    "--c-star-fg": p.starFg,
                },
            }}
        >
            <LeftParticles />
            <RightParticles />

            <DialogTitle
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    zIndex: 5002,
                }}
                component="div"
            >
                <Logo
                    sx={{
                        width: 128,
                        height: "auto",
                        filter: `drop-shadow(${p.glow} ${color})`,
                        color,
                    }}
                />

                <Typography
                    variant="h5"
                    sx={{
                        "& b": {
                            color,
                            fontWeight: 600,
                            textShadow: `${p.glow} ${color}`,
                        },
                    }}
                >
                    {t("welcomeTo")} <b>zbiorkom.live</b>
                </Typography>

                <Typography variant="body1" sx={{ color: "text.secondary", textAlign: "center" }}>
                    {t("welcomeText")}
                </Typography>
            </DialogTitle>

            <DialogContent
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.25,
                    padding: 0,
                    marginY: 1,
                }}
            >
                <CitySelect
                    cities={cityList}
                    onCityClick={(city) => {
                        setOpen(false);
                        localStorage.setItem("city", city.id);

                        window.skipPadding = true;
                        map?.flyTo({
                            center: city.location,
                            zoom: city.zoom || 16,
                            duration: 0,
                            padding: {
                                top: 0,
                                right: 0,
                                bottom: 0,
                                left: 0,
                            },
                        });

                        setTimeout(() => navigate(`/${city.id}`), 100);
                    }}
                />
            </DialogContent>
        </Dialog>
    );
};
