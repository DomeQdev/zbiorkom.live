import { create } from "zustand";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeState {
    color: string;
    setColor: (color: string) => void;
    mode: ThemeMode;
    setMode: (mode: ThemeMode) => void;
    systemDark: boolean;
}

const query = window.matchMedia("(prefers-color-scheme: dark)");

const readMode = (): ThemeMode => {
    const stored = localStorage.getItem("themeMode");
    if (stored === "light" || stored === "dark" || stored === "system") return stored;

    // before the 3-way setting only the map had a dark switch
    return "system";
};

export const resolveDark = (mode: ThemeMode, systemDark: boolean) =>
    mode === "system" ? systemDark : mode === "dark";

// keeps <html data-theme>, the status bar colour and the pre-paint background in step with the theme
const applyToDocument = (dark: boolean, color: string) => {
    const root = document.documentElement;
    root.dataset.theme = dark ? "dark" : "light";
    root.style.colorScheme = dark ? "dark" : "light";
    root.style.background = dark ? "#1a1f26" : "#e2e8f0";

    document.querySelector("meta[name=theme-color]")?.setAttribute("content", color);
};

const useThemeStore = create<ThemeState>()((set, get) => ({
    color: localStorage.getItem("themeColor") || "#276b2b",
    setColor: (color) => {
        localStorage.setItem("themeColor", color);
        document.querySelector("meta[name=theme-color]")?.setAttribute("content", color);

        set({ color });
    },
    mode: readMode(),
    setMode: (mode) => {
        localStorage.setItem("themeMode", mode);
        set({ mode });
        applyToDocument(resolveDark(mode, get().systemDark), get().color);
    },
    systemDark: query.matches,
}));

query.addEventListener("change", (e) => {
    useThemeStore.setState({ systemDark: e.matches });

    const { mode, color } = useThemeStore.getState();
    applyToDocument(resolveDark(mode, e.matches), color);
});

applyToDocument(
    resolveDark(useThemeStore.getState().mode, useThemeStore.getState().systemDark),
    useThemeStore.getState().color,
);

export const useIsDark = () => useThemeStore((state) => resolveDark(state.mode, state.systemDark));

export default useThemeStore;
