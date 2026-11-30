import { useEffect, useRef, useState } from "react";
import { Box, ClickAwayListener, Typography } from "@mui/material";
import { InfoOutlined } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { useMap } from "@vis.gl/react-maplibre";
import { useMapStyleStore } from "@/hooks/useMapStyleStore";
import { useQueryAttributions } from "@/hooks/useQueryAttributions";
import { mapStyles } from "./mapStyle";
import { EAttribution } from "typings";

const BUTTON_SIZE = 24; // px
const TRANSITION = "300ms cubic-bezier(0.2, 0, 0, 1)";

export default ({ attributions }: { attributions: number[] }) => {
    const { t } = useTranslation("Attribution");
    const { current: map } = useMap();
    const [open, setOpen] = useState(false);
    const [contentSize, setContentSize] = useState<[number, number]>([BUTTON_SIZE, BUTTON_SIZE]);
    const contentRef = useRef<HTMLDivElement>(null);
    const selectedStyle = useMapStyleStore((state) => state.selectedStyle);
    const { data: allAttributions } = useQueryAttributions();

    const mapAttribution = (mapStyles[selectedStyle] || mapStyles.basic).attribution;
    const dataAttributions = allAttributions
        ? attributions.flatMap((index) => (allAttributions[index] ? [allAttributions[index]] : []))
        : [];

    useEffect(() => {
        const content = contentRef.current!;
        const observer = new ResizeObserver(() =>
            setContentSize([content.offsetWidth, content.offsetHeight]),
        );
        observer.observe(content);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!map || !open) return;

        const close = () => setOpen(false);
        map.on("movestart", close);

        return () => {
            map.off("movestart", close);
        };
    }, [map, open]);

    return (
        <ClickAwayListener
            onClickAway={() => setOpen(false)}
            mouseEvent="onPointerDown"
            touchEvent="onTouchStart"
        >
            <Box
                role="button"
                aria-label={t("attributions")}
                aria-expanded={open}
                onClick={() => setOpen(true)}
                sx={{
                    position: "absolute",
                    left: 16,
                    bottom: 16,
                    zIndex: 1000,
                    overflow: "hidden",
                    width: open ? contentSize[0] : BUTTON_SIZE,
                    height: open ? contentSize[1] : BUTTON_SIZE,
                    borderRadius: open ? "16px" : `${BUTTON_SIZE / 2}px`,
                    backgroundColor: "#fff",
                    color: "rgba(0, 0, 0, 0.87)",
                    cursor: open ? "auto" : "pointer",
                    transition: `width ${TRANSITION}, height ${TRANSITION}, border-radius ${TRANSITION}`,
                    "& a": { color: "inherit" },
                }}
            >
                <InfoOutlined
                    sx={{
                        position: "absolute",
                        left: 3,
                        bottom: 3,
                        fontSize: 18,
                        opacity: open ? 0 : 1,
                        transition: `opacity ${TRANSITION}`,
                    }}
                />

                <Box
                    ref={contentRef}
                    sx={{
                        position: "absolute",
                        left: 0,
                        bottom: 0,
                        width: "max-content",
                        maxWidth: "min(360px, calc(100vw - 32px))",
                        padding: 1.5,
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                        opacity: open ? 1 : 0,
                        pointerEvents: open ? "auto" : "none",
                        transition: `opacity ${TRANSITION}`,
                    }}
                >
                    <div>
                        <Typography variant="overline" color="rgba(0, 0, 0, 0.6)" lineHeight={1.5}>
                            {t("map")}
                        </Typography>
                        <Typography
                            variant="body2"
                            dangerouslySetInnerHTML={{ __html: mapAttribution.join(" ") }}
                        />
                    </div>

                    {dataAttributions.length > 0 && (
                        <div>
                            <Typography variant="overline" color="rgba(0, 0, 0, 0.6)" lineHeight={1.5}>
                                {t("data")}
                            </Typography>
                            {dataAttributions.map((attribution) => (
                                <Typography key={attribution[EAttribution.publisher]} variant="body2">
                                    <a href={attribution[EAttribution.url]} target="_blank" rel="noreferrer">
                                        {attribution[EAttribution.publisher]}
                                    </a>
                                    {attribution[EAttribution.license] && (
                                        <Box component="span" sx={{ color: "rgba(0, 0, 0, 0.6)" }}>
                                            {" · "}
                                            {attribution[EAttribution.license]}
                                        </Box>
                                    )}
                                </Typography>
                            ))}
                        </div>
                    )}
                </Box>
            </Box>
        </ClickAwayListener>
    );
};
