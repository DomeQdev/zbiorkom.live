import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Box, IconButton, List, SwipeableDrawer, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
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
    KeyboardArrowDown,
    LightMode,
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

    return (
        <SwipeableDrawer
            anchor="left"
            open={open}
            onOpen={setOpen}
            onClose={setClose}
            sx={{
                "& .MuiDrawer-paper": {
                    borderRadius: "0 16px 16px 0",
                    minWidth: 240,
                },
                zIndex: 1400,
            }}
            disableSwipeToOpen
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    paddingRight: 2,
                    color: "text.primary",
                    cursor: "pointer",
                }}
                onClick={() => navigate("/cities")}
            >
                <Logo sx={{ width: 72, height: 72, fill: "var(--mui-palette-text-primary)" }} />

                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <b>Zbiorkom.live</b>
                    <span
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        {cities[city!]?.name}
                        <KeyboardArrowDown />
                    </span>
                </Box>
            </Box>

            <List
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    mx: 1,
                }}
            >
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

            <Box sx={{ mx: 2, mt: 2, display: "flex", flexDirection: "column", gap: 0.5 }}>
                <Typography variant="caption" color="text.secondary">
                    {t("appearance")}
                </Typography>

                <ToggleButtonGroup
                    exclusive
                    fullWidth
                    size="small"
                    value={mode}
                    onChange={(_, value: ThemeMode | null) => value && setMode(value)}
                    sx={{
                        "& .MuiToggleButton-root": {
                            flexDirection: "column",
                            gap: 0.25,
                            padding: "6px 4px",
                            textTransform: "none",
                            fontSize: "0.75rem",
                            lineHeight: 1.2,
                            color: "text.primary",
                            border: "1px solid var(--mui-palette-divider)",
                        },
                        "& .MuiToggleButton-root.Mui-selected": {
                            backgroundColor: "background.default",
                            color: "text.primary",
                            fontWeight: 600,
                        },
                    }}
                >
                    <ToggleButton value="light" aria-label={t("themeLight")}>
                        <LightMode fontSize="small" />
                        {t("themeLight")}
                    </ToggleButton>
                    <ToggleButton value="dark" aria-label={t("themeDark")}>
                        <DarkMode fontSize="small" />
                        {t("themeDark")}
                    </ToggleButton>
                    <ToggleButton value="system" aria-label={t("themeSystem")}>
                        <SettingsBrightness fontSize="small" />
                        {t("themeSystem")}
                    </ToggleButton>
                </ToggleButtonGroup>
            </Box>

            <div
                style={{
                    position: "absolute",
                    bottom: 8,
                    left: 8,
                    color: "var(--mui-palette-text-secondary)",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <Box>
                    <IconButton href="https://www.facebook.com/profile.php?id=61558868339377" target="_blank">
                        <Facebook htmlColor="var(--mui-palette-text-secondary)" />
                    </IconButton>
                    <IconButton href="https://www.instagram.com/zbiorkom.live/" target="_blank">
                        <Instagram htmlColor="var(--mui-palette-text-secondary)" />
                    </IconButton>
                    <IconButton href="https://github.com/DomeQdev/zbiorkom.live" target="_blank">
                        <GitHub htmlColor="var(--mui-palette-text-secondary)" />
                    </IconButton>
                    <IconButton href="https://discord.gg/gUhMz2Wckf" target="_blank">
                        <DiscordIcon htmlColor="var(--mui-palette-text-secondary)" />
                    </IconButton>
                    <IconButton href="mailto:admin@zbiorkom.live" target="_blank">
                        <Email htmlColor="var(--mui-palette-text-secondary)" />
                    </IconButton>
                </Box>

                <a
                    style={{
                        fontSize: "0.75rem",
                        cursor: "pointer",
                        textDecoration: "none",
                        color: "inherit",
                    }}
                    href="/privacy-policy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {t("privacyPolicy")}
                </a>
                <span style={{ fontSize: "0.75rem" }}>&copy; zbiorkom.live</span>
            </div>
        </SwipeableDrawer>
    );
};
