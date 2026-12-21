import { Box } from "@mui/material";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import BrigadeTripTag from "./BrigadeTripTag";
import { BrigadeListTrip, EBrigadeListTrip, ERoute, Route } from "typings";

const GAP = 6;

type Props = {
    trips: BrigadeListTrip[];
};

// the first and the last trips of a brigade, as many as two lines hold, the ones left out counted between them
export default ({ trips }: Props) => {
    const container = useRef<HTMLDivElement | null>(null);
    const probes = useRef<HTMLDivElement | null>(null);
    const [[head, tail], setEnds] = useState([1, trips.length > 1 ? 1 : 0]);

    const routes = [
        ...new Map<string, Route>(
            trips.map((trip) => [trip[EBrigadeListTrip.route][ERoute.id], trip[EBrigadeListTrip.route]]),
        ).values(),
    ];

    useLayoutEffect(() => {
        const measure = () => {
            const width = container.current!.clientWidth;
            const [more, ...tags] = Array.from(probes.current!.children, (probe) =>
                Math.ceil(probe.getBoundingClientRect().width),
            );
            const widths = trips.map((trip) => {
                const id = trip[EBrigadeListTrip.route][ERoute.id];
                return tags[routes.findIndex((route) => route[ERoute.id] === id)];
            });

            const fits = (head: number, tail: number) => {
                const shown = [...widths.slice(0, head), ...widths.slice(widths.length - tail)];
                if (head + tail < widths.length) shown.splice(head, 0, more);

                let lines = 1;
                let x = 0;
                for (const tag of shown) {
                    if (x > 0 && x + GAP + tag > width) {
                        lines++;
                        x = tag;
                    } else {
                        x += (x > 0 ? GAP : 0) + tag;
                    }
                }

                return lines <= 2;
            };

            if (fits(trips.length, 0)) return setEnds([trips.length, 0]);

            let head = 1;
            let tail = 1;
            let grew = true;
            while (grew) {
                grew = false;

                if (head + tail < trips.length && fits(head + 1, tail)) {
                    head++;
                    grew = true;
                }
                if (head + tail < trips.length && fits(head, tail + 1)) {
                    tail++;
                    grew = true;
                }
            }

            setEnds([head, tail]);
        };

        measure();

        // the probes too: they change width once the font is in
        const observer = new ResizeObserver(measure);
        observer.observe(container.current!);
        observer.observe(probes.current!);

        return () => observer.disconnect();
    }, [trips]);

    const hidden = trips.length - head - tail;

    const more = (count: number | string) => (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                padding: "1px 8px",
                borderRadius: "8px",
                backgroundColor: "action.hover",
                color: "text.secondary",
                fontSize: "0.9em",
            }}
        >
            +{count}
        </Box>
    );

    return (
        <Box
            ref={container}
            sx={{ position: "relative", display: "flex", flexWrap: "wrap", gap: `${GAP}px` }}
        >
            {[...trips.slice(0, head), ...trips.slice(trips.length - tail)].map((trip, i) => (
                <Fragment key={trip[EBrigadeListTrip.start]}>
                    {i === head && hidden > 0 && more(hidden)}

                    <BrigadeTripTag
                        route={trip[EBrigadeListTrip.route]}
                        direction={trip[EBrigadeListTrip.direction]}
                        start={trip[EBrigadeListTrip.start]}
                    />
                </Fragment>
            ))}

            <Box
                ref={probes}
                aria-hidden
                sx={{ position: "absolute", display: "flex", visibility: "hidden" }}
            >
                {more("00")}
                {routes.map((route) => (
                    <BrigadeTripTag key={route[ERoute.id]} route={route} direction={0} start={0} />
                ))}
            </Box>
        </Box>
    );
};
