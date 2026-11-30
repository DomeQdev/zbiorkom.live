import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ButtonBase, IconButton } from "@mui/material";
import { AddAPhotoOutlined } from "@mui/icons-material";
import { christmasPhotoUrl } from "@/hooks/useQueryChristmas";
import { ChristmasVehicle } from "typings";

type Props = {
    vehicle: ChristmasVehicle;
    onOpen?: () => void;
    onAddPhoto: () => void;
};

export default ({ vehicle, onOpen, onAddPhoto }: Props) => {
    const { t } = useTranslation("Christmas");
    const photosRef = useRef<HTMLDivElement>(null);
    const [index, setIndex] = useState(0);
    const photo = vehicle.photos[index] || vehicle.photos[0];

    if (!photo) {
        return (
            <ButtonBase className="xmas-photo empty" onClick={onAddPhoto}>
                <span className="xmas-icon">
                    <AddAPhotoOutlined />
                </span>
                <span className="xmas-muted">{t("firstPhoto")}</span>
            </ButtonBase>
        );
    }

    return (
        <div className="xmas-photo-wrap">
            <div
                ref={photosRef}
                className="xmas-photos"
                style={{ cursor: onOpen ? "pointer" : undefined }}
                onClick={onOpen}
                onScroll={(event) =>
                    setIndex(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))
                }
            >
                {vehicle.photos.map((slide) => (
                    <img
                        key={slide.id}
                        src={christmasPhotoUrl(slide.file)}
                        alt={vehicle.name}
                        loading="lazy"
                    />
                ))}
            </div>

            {vehicle.position && <span className="xmas-live">{t("live")}</span>}

            <IconButton className="xmas-round" onClick={onAddPhoto}>
                <AddAPhotoOutlined />
            </IconButton>

            <div className="xmas-photo-footer">
                <span className="xmas-credit">
                    {[t("photoBy", { author: photo.author }), photo.description].filter(Boolean).join(" · ")}
                </span>

                {vehicle.photos.length > 1 && (
                    <span className="xmas-dots">
                        {vehicle.photos.map((slide, i) => (
                            <i
                                key={slide.id}
                                className={i === index ? "on" : ""}
                                onClick={() =>
                                    photosRef.current!.scrollTo({
                                        left: i * photosRef.current!.clientWidth,
                                        behavior: "smooth",
                                    })
                                }
                            />
                        ))}
                    </span>
                )}
            </div>
        </div>
    );
};
