import { ArrowDropDown, ArrowDropUp } from "@mui/icons-material";
import { Fab, Fade } from "@mui/material";
import { ColorRole } from "material-color-lite";
import { pickScheme } from "@/util/scheme";
import { useIsDark } from "@/hooks/useThemeStore";
import { useMemo } from "react";

type Props = {
    scrollType?: "up" | "down" | false;
    color: string;
    onClick: () => void;
};

export default ({ scrollType, color, onClick }: Props) => {
    const isDark = useIsDark();
    const { primaryContainer, onPrimaryContainer } = useMemo(
        () => pickScheme(isDark)(color, [ColorRole.PrimaryContainer, ColorRole.OnPrimaryContainer]),
        [color, isDark],
    );

    return (
        <Fade in={!!scrollType}>
            <Fab
                color="primary"
                size="small"
                sx={{
                    position: "absolute",
                    bottom: 16,
                    right: 16,
                    zIndex: 9999,
                    color: onPrimaryContainer,
                    backgroundColor: primaryContainer,
                    "&:hover": {
                        backgroundColor: primaryContainer,
                    },
                }}
                onClick={onClick}
            >
                {scrollType === "up" && <ArrowDropUp />}
                {scrollType === "down" && <ArrowDropDown />}
            </Fab>
        </Fade>
    );
};
