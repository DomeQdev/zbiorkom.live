import { CSSProperties, useMemo } from "react";
import useExecutionScheme from "@/pages/Executions/useExecutionScheme";
import { fadeColor } from "@/util/tools";

// the same tonal roles as "Co wyjechało?", handed to christmas.css as custom properties
export default (): CSSProperties => {
    const scheme = useExecutionScheme();

    return useMemo(
        () =>
            ({
                "--xmas-bg": scheme.background,
                "--xmas-surface": fadeColor(scheme.surfaceVariant, 0.45, scheme.background),
                "--xmas-text": scheme.onSurface,
                "--xmas-muted": scheme.onSurfaceVariant,
                "--xmas-primary": scheme.primary,
                "--xmas-on-primary": scheme.onPrimary,
                "--xmas-chip": scheme.secondaryContainer,
                "--xmas-on-chip": scheme.onSecondaryContainer,
            }) as CSSProperties,
        [scheme],
    );
};
