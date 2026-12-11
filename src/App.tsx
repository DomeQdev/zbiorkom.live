import { generateDarkScheme, generateLightScheme, ColorRole } from "material-color-lite";
import { createTheme, ThemeProvider } from "@mui/material";
import CheckUpdate from "./components/pages/CheckUpdate";
import Router from "./components/util/Router";
import useBackendStore from "@/hooks/useBackendStore";
import useThemeStore, { useIsDark } from "@/hooks/useThemeStore";
import { useMemo } from "react";

const roles = [
    ColorRole.Primary,
    ColorRole.OnPrimary,
    ColorRole.PrimaryContainer,
    ColorRole.OnPrimaryContainer,
    ColorRole.Secondary,
    ColorRole.OnSecondary,
    ColorRole.SecondaryContainer,
    ColorRole.OnSecondaryContainer,
    ColorRole.Error,
    ColorRole.OnError,
    ColorRole.ErrorContainer,
    ColorRole.OnErrorContainer,
    ColorRole.Background,
    ColorRole.OnBackground,
    ColorRole.OnSurface,
    ColorRole.InverseOnSurface,
] as const;

export default () => {
    const color = useThemeStore((state) => state.color);
    const isDark = useIsDark();
    const version = useBackendStore((state) => state.version);
    const md3Theme = useMemo(
        () => (isDark ? generateDarkScheme : generateLightScheme)(color, roles),
        [color, isDark],
    );

    // the dark scheme paints its "tonal" surfaces with the on-* roles, the light one with the containers
    const tone = isDark
        ? {
              primary: md3Theme.onPrimary,
              onPrimary: md3Theme.primary,
              secondary: md3Theme.onSecondary,
              onSecondary: md3Theme.secondary,
              error: md3Theme.onError,
              onError: md3Theme.error,
              chip: md3Theme.onPrimary,
              chipText: md3Theme.primary,
              strong: md3Theme.primary,
              disabledText: md3Theme.onPrimary,
              hover: "hsla(0, 0%, 100%, 0.1)",
              disabled: "hsla(0, 0%, 100%, 0.3)",
          }
        : {
              primary: md3Theme.primaryContainer,
              onPrimary: md3Theme.onPrimaryContainer,
              secondary: md3Theme.secondaryContainer,
              onSecondary: md3Theme.onSecondaryContainer,
              error: md3Theme.errorContainer,
              onError: md3Theme.onErrorContainer,
              chip: md3Theme.primaryContainer,
              chipText: md3Theme.onPrimaryContainer,
              strong: md3Theme.primary,
              disabledText: md3Theme.onPrimaryContainer,
              hover: "hsla(0, 0%, 0%, 0.08)",
              disabled: "hsla(0, 0%, 0%, 0.3)",
          };

    const theme = createTheme({
        cssVariables: true,
        palette: {
            mode: isDark ? "dark" : "light",
            primary: {
                main: tone.primary,
                contrastText: tone.onPrimary,
            },
            secondary: {
                main: tone.secondary,
                contrastText: tone.onSecondary,
            },
            error: {
                main: tone.error,
                contrastText: tone.onError,
            },
            background: {
                default: md3Theme.background,
                paper: md3Theme.inverseOnSurface,
            },
            text: {
                primary: md3Theme.onSurface,
            },
            action: {
                active: md3Theme.onBackground,
                hover: tone.hover,
                selected: md3Theme.onPrimaryContainer,
                disabled: tone.disabled,
                disabledBackground: md3Theme.primary,
            },
        },
        shape: {
            borderRadius: 12,
        },
        components: {
            MuiFab: {
                styleOverrides: {
                    root: {
                        borderRadius: 12,
                        textTransform: "none",
                        "&.Mui-disabled": {
                            color: tone.disabledText,
                        },
                    },
                },
            },
            MuiListItemButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 24,
                    },
                },
            },
            MuiTextField: {
                styleOverrides: {
                    root: {
                        "& .MuiInputBase-root": {
                            borderRadius: 24,
                        },
                        "& .MuiOutlinedInput-root": {
                            backgroundColor: md3Theme.inverseOnSurface,
                            "& input": {
                                color: md3Theme.onBackground,
                            },
                            "& fieldset": {
                                borderColor: "transparent",
                            },
                            "&:hover fieldset": {
                                borderColor: "transparent",
                            },
                            "&.Mui-focused fieldset": {
                                borderColor: "transparent",
                            },
                        },
                    },
                },
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        textTransform: "none",
                        backgroundColor: md3Theme.primaryContainer,
                        boxShadow: "none",
                        transition: "border-radius 0.2s",
                        borderRadius: 24,
                        "&:hover": {
                            backgroundColor: md3Theme.primaryContainer,
                            boxShadow: "none",
                        },
                    },
                    text: {
                        backgroundColor: "transparent",
                        color: md3Theme.primary,
                        "&:hover": {
                            backgroundColor: "transparent",
                        },
                    },
                    outlined: {
                        backgroundColor: tone.strong,
                        "&:hover": {
                            backgroundColor: tone.strong,
                        },
                    },
                },
            },
            MuiCheckbox: {
                styleOverrides: {
                    root: {
                        "&.Mui-checked": {
                            color: md3Theme.primary,
                        },
                    },
                },
            },
            MuiRadio: {
                styleOverrides: {
                    root: {
                        "&.Mui-checked": {
                            color: md3Theme.primary,
                        },
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        backgroundColor: tone.chip,
                        color: tone.chipText,
                        fontWeight: "bold",
                        "& .MuiSvgIcon-root": {
                            color: tone.chipText,
                        },
                        "&:hover": {
                            backgroundColor: tone.chip,
                            "& span": {
                                textDecoration: "line-through",
                            },
                        },
                    },
                },
            },
            MuiDrawer: {
                styleOverrides: {
                    paper: {
                        backgroundColor: md3Theme.primaryContainer,
                    },
                },
            },
            MuiDialog: {
                styleOverrides: {
                    paper: {
                        backgroundColor: md3Theme.background,
                    },
                },
            },
            MuiDialogTitle: {
                styleOverrides: {
                    root: {
                        padding: 12,
                    },
                },
            },
            MuiCircularProgress: {
                styleOverrides: {
                    colorPrimary: {
                        color: md3Theme.primary,
                    },
                },
            },
            MuiLinearProgress: {
                styleOverrides: {
                    colorPrimary: {
                        backgroundColor: md3Theme.primary,
                    },
                },
            },
            MuiMenu: {
                styleOverrides: {
                    list: {
                        padding: 0,
                    },
                },
            },
            MuiMenuItem: {
                styleOverrides: {
                    root: {
                        padding: "8px 12px",
                    },
                },
            },
            MuiTabs: {
                styleOverrides: {
                    root: {
                        "& .MuiTabs-indicator": {
                            backgroundColor: md3Theme.primary,
                        },
                        "& .MuiTabs-scrollButtons.Mui-disabled": {
                            opacity: 0.3,
                        },
                    },
                },
            },
            MuiTab: {
                styleOverrides: {
                    root: {
                        "&.Mui-selected": {
                            color: md3Theme.primary,
                        },
                    },
                },
            },
            MuiFormLabel: {
                styleOverrides: {
                    root: {
                        "&.Mui-focused": {
                            color: md3Theme.primary,
                        },
                    },
                },
            },
        },
    });

    return (
        <ThemeProvider theme={theme}>
            <Router key={version} />
            <CheckUpdate />
        </ThemeProvider>
    );
};
