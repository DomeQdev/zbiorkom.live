import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
    Box,
    ButtonBase,
    IconButton,
    Link,
    List,
    SwipeableDrawer,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";
import useThemeStore, { ThemeMode } from "@/hooks/useThemeStore";
import { useTranslation } from "react-i18next";
import MenuItem from "./MenuItem";
import { DiscordIcon, Logo } from "@/ui/Icon";
import cities from "cities";
import {
    Email,
    EventNote,
    EventNoteOutlined,
    DarkMode,
    Facebook,
    GitHub,
    History,
    Instagram,
    LightMode,
    LocationCityOutlined,
    UnfoldMore,
    Newspaper,
    Place,
    PlaceOutlined,
    Settings,
    SettingsOutlined,
    SettingsBrightness,
} from "@mui/icons-material";

export default ({
    open,
    setOpen,
    setClose,
}: {
    open: boolean;
    setOpen: () => void;
    setClose: () => void;
}) => {
    const { t } = useTranslation("Menu");
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { city } = useParams();
    const mode = useThemeStore((state) => state.mode);
    const setMode = useThemeStore((state) => state.setMode);

    const path = pathname.split("/")[2];

    const iconButton = {
        color: "text.secondary",
        transition: "color 150ms ease, background-color 150ms ease",
        "&:hover": { color: "text.primary" },
    };

    return (
        <SwipeableDrawer
            anchor="left"
            open={open}
            onOpen={setOpen}
            onClose={setClose}
            sx={{
                "& .MuiDrawer-paper": {
                    backgroundColor: "background.paper",
                    borderRadius: "0 16px 16px 0",
                    width: 280,
                    maxWidth: "calc(100vw - 48px)",
                    display: "flex",
                    flexDirection: "column",
                    padding: 1.5,
                    boxSizing: "border-box",
                },
                zIndex: 1400,
            }}
            disableSwipeToOpen
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1, pt: 0.5, color: "text.primary" }}>
                <Logo sx={{ width: 40, height: 40, flexShrink: 0, fill: "var(--mui-palette-text-primary)" }} />
                <Typography sx={{ fontSize: 17, fontWeight: 500 }}>Zbiorkom.live</Typography>
            </Box>

            <ButtonBase
                onClick={() => navigate("/cities")}
                aria-label={`${t("changeCity")}: ${cities[city!]?.name ?? ""}`}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mt: 1.5,
                    padding: "10px 12px 10px 16px",
                    borderRadius: 6,
                    backgroundColor: "background.default",
                    color: "text.primary",
                    textAlign: "left",
                    transition: "background-color 150ms ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1)",
                    "@media (hover: hover) and (pointer: fine)": {
                        "&:hover": { backgroundColor: "action.hover" },
                    },
                    "&:active": { transform: "scale(0.97)" },
                    "&.Mui-focusVisible": { outline: "2px solid var(--mui-palette-primary-main)", outlineOffset: 3 },
                    "@media (prefers-reduced-motion: reduce)": { "&:active": { transform: "none" } },
                }}
            >
                <LocationCityOutlined sx={{ fontSize: 22, color: "text.secondary", flexShrink: 0 }} />
                <Typography
                    component="span"
                    sx={{
                        flexGrow: 1,
                        minWidth: 0,
                        fontSize: 15,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                    }}
                >
                    {cities[city!]?.name}
                </Typography>
                <UnfoldMore sx={{ fontSize: 20, color: "text.secondary", flexShrink: 0 }} />
            </ButtonBase>

            <List component="nav" sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 2, p: 0 }}>
                <MenuItem
                    icon={<Place />}
                    outlinedIcon={<PlaceOutlined />}
                    name={t("map")}
                    active={!path}
                    onClick={() => navigate(`/${city}`, { state: undefined })}
                />
                <MenuItem
                    icon={<EventNote />}
                    outlinedIcon={<EventNoteOutlined />}
                    name={t("schedules")}
                    active={path === "routes"}
                    onClick={() => navigate(`/${city}/routes`, { state: undefined })}
                />
                <MenuItem
                    icon={<Newspaper />}
                    outlinedIcon={<Newspaper />}
                    name={t("blog")}
                    active={path === "blog"}
                    onClick={() => navigate(`/${city}/blog`, { state: undefined })}
                />
                <MenuItem
                    icon={<History />}
                    outlinedIcon={<History />}
                    name={t("executions")}
                    active={path === "executions"}
                    onClick={() => navigate(`/${city}/executions`, { state: undefined })}
                />
                <MenuItem
                    icon={<Settings />}
                    outlinedIcon={<SettingsOutlined />}
                    name={t("settings")}
                    active={path === "settings"}
                    onClick={() => navigate(`/${city}/settings`, { state: undefined })}
                />
            </List>

            <Box sx={{ flexGrow: 1, minHeight: 16 }} />

            <ToggleButtonGroup
                exclusive
                fullWidth
                size="small"
                value={mode}
                aria-label={t("appearance")}
                onChange={(_, value: ThemeMode | null) => value && setMode(value)}
                sx={{
                    backgroundColor: "background.default",
                    borderRadius: 6,
                    padding: "4px",
                    gap: "4px",
                    "& .MuiToggleButton-root": {
                        gap: 0.75,
                        padding: "7px 4px",
                        textTransform: "none",
                        fontSize: 13,
                        lineHeight: 1.2,
                        color: "text.secondary",
                        border: 0,
                        borderRadius: "20px !important",
                        transition: "background-color 150ms ease, color 150ms ease",
                        "&:hover": { backgroundColor: "action.hover", color: "text.primary" },
                    },
                    "& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover": {
                        backgroundColor: "primary.main",
                        color: "primary.contrastText",
                    },
                    "& .MuiSvgIcon-root": { fontSize: 18 },
                }}
            >
                <ToggleButton value="light" aria-label={t("themeLight")}>
                    <LightMode />
                    {t("themeLight")}
                </ToggleButton>
                <ToggleButton value="dark" aria-label={t("themeDark")}>
                    <DarkMode />
                    {t("themeDark")}
                </ToggleButton>
                <ToggleButton value="system" aria-label={t("themeSystem")}>
                    <SettingsBrightness />
                    {t("themeSystem")}
                </ToggleButton>
            </ToggleButtonGroup>

            <Box sx={{ mt: 1.5, color: "text.secondary" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <IconButton
                        aria-label="Facebook"
                        href="https://www.facebook.com/profile.php?id=61558868339377"
                        target="_blank"
                        sx={iconButton}
                    >
                        <Facebook />
                    </IconButton>
                    <IconButton
                        aria-label="Instagram"
                        href="https://www.instagram.com/zbiorkom.live/"
                        target="_blank"
                        sx={iconButton}
                    >
                        <Instagram />
                    </IconButton>
                    <IconButton
                        aria-label="GitHub"
                        href="https://github.com/DomeQdev/zbiorkom.live"
                        target="_blank"
                        sx={iconButton}
                    >
                        <GitHub />
                    </IconButton>
                    <IconButton aria-label="Discord" href="https://discord.gg/gUhMz2Wckf" target="_blank" sx={iconButton}>
                        <DiscordIcon />
                    </IconButton>
                    <IconButton aria-label="E-mail" href="mailto:admin@zbiorkom.live" target="_blank" sx={iconButton}>
                        <Email />
                    </IconButton>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: 12,
                        px: 1,
                        pt: 0.5,
                    }}
                >
                    <Link
                        href="/privacy-policy.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        color="inherit"
                        underline="hover"
                    >
                        {t("privacyPolicy")}
                    </Link>
                    <span>&copy; zbiorkom.live</span>
                </Box>
            </Box>
        </SwipeableDrawer>
    );
};
