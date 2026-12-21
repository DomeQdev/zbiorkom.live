import { Box } from "@mui/material";
import { ArrowBack, ArrowForward } from "@mui/icons-material";
import { ColorRole, generateDarkScheme } from "material-color-lite";
import { useMemo } from "react";
import RouteTag from "@/map/RouteTag";
import { getTime } from "@/util/tools";
import { ERoute, Route } from "typings";

type Props = {
    route: Route;
    direction: number; // the feed's direction_id: 0 points right, anything else left
    start: number;
    fontSize?: string;
};

// a trip a brigade drives: its line lapping over the departure, the arrow on the side it heads to
export default ({ route, direction, start, fontSize }: Props) => {
    const Arrow = direction === 0 ? ArrowForward : ArrowBack;
    const color = route[ERoute.color];
    const { secondaryContainer, onSecondaryContainer } = useMemo(
        () => generateDarkScheme(color, [ColorRole.SecondaryContainer, ColorRole.OnSecondaryContainer]),
        [color],
    );

    return (
        <Box sx={{ display: "flex", flexShrink: 0, fontSize }}>
            <RouteTag route={route} />

            <Box
                sx={{
                    display: "flex",
                    flexDirection: direction === 0 ? "row" : "row-reverse",
                    alignItems: "center",
                    gap: "3px",
                    marginLeft: "-8px",
                    padding: "1px 6px 1px 14px",
                    borderRadius: "8px",
                    backgroundColor: secondaryContainer,
                    color: onSecondaryContainer,
                    fontVariantNumeric: "tabular-nums",
                }}
            >
                <Box sx={{ fontSize: "0.9em" }}>{getTime(start)}</Box>
                <Arrow sx={{ fontSize: "0.95em" }} />
            </Box>
        </Box>
    );
};
