import { generateDarkScheme, generateLightScheme } from "material-color-lite";

export const pickScheme = (isDark: boolean) => (isDark ? generateDarkScheme : generateLightScheme);
