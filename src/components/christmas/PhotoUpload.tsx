import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Button,
    ButtonBase,
    Checkbox,
    Dialog,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    IconButton,
    MenuItem,
    TextField,
} from "@mui/material";
import { AddAPhotoOutlined, ArrowBack, Check } from "@mui/icons-material";
import { christmasKey } from "@/hooks/useQueryChristmas";
import { DELAY_COLORS } from "@/pages/Executions/useExecutionScheme";
import { ChristmasPage } from "typings";
import useChristmasVars from "./scheme";

const UPLOAD_MAX_BYTES = 950_000; // the API takes up to 1 MB
const MAX_EDGE = 2048; // px
const AUTHOR_MAX = 32;
const DESCRIPTION_MAX = 280;

type Props = {
    page: ChristmasPage;
    vehicle?: string;
    onClose: () => void;
};

export default ({ page, vehicle: initialVehicle, onClose }: Props) => {
    const { t } = useTranslation("Christmas");
    const vars = useChristmasVars();
    const [vehicle, setVehicle] = useState(
        initialVehicle || christmasKey(page.vehicles[0].city, page.vehicles[0].id),
    );
    const [file, setFile] = useState<File>();
    const [preview, setPreview] = useState<string>();
    const [author, setAuthor] = useState(() => {
        try {
            return localStorage.getItem("christmasAuthor") || "";
        } catch {
            return "";
        }
    });
    const [description, setDescription] = useState("");
    const [consent, setConsent] = useState(false);
    const [state, setState] = useState<"idle" | "sending" | "sent" | string>("idle");

    const send = async () => {
        setState("sending");

        try {
            const bitmap = await createImageBitmap(file!);
            let scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
            let quality = 0.86;
            let blob: Blob | null = null;

            for (let attempt = 0; attempt < 8; attempt++) {
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(bitmap.width * scale);
                canvas.height = Math.round(bitmap.height * scale);
                canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

                blob = await new Promise<Blob | null>((resolve) =>
                    canvas.toBlob(resolve, "image/webp", quality),
                );
                if (blob?.type !== "image/webp") {
                    blob = await new Promise<Blob | null>((resolve) =>
                        canvas.toBlob(resolve, "image/jpeg", quality),
                    );
                }
                if (blob && blob.size <= UPLOAD_MAX_BYTES) break;

                quality = Math.max(0.55, quality - 0.1);
                scale *= 0.85;
            }

            if (!blob || blob.size > UPLOAD_MAX_BYTES) {
                setState("INVALID_PHOTO");
                return;
            }

            const body = new FormData();
            body.append("vehicle", vehicle);
            body.append("author", author.trim());
            body.append("description", description.trim());
            body.append("photo", blob, blob.type === "image/webp" ? "photo.webp" : "photo.jpg");

            const res = await fetch(`${Gay.base}/api6.1/christmas/${page.id}/photos`, {
                method: "POST",
                body,
            });
            if (!res.ok) {
                setState((await res.json().catch(() => ({}))).error || "UNKNOWN_ERROR");
                return;
            }

            try {
                localStorage.setItem("christmasAuthor", author.trim());
            } catch {}
            setState("sent");
        } catch {
            setState("UNKNOWN_ERROR");
        }
    };

    return (
        <Dialog
            open
            fullWidth
            maxWidth="xs"
            fullScreen={window.innerWidth <= 600}
            onClose={onClose}
            slotProps={{ paper: { style: vars } }}
        >
            <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <IconButton onClick={onClose}>
                    <ArrowBack />
                </IconButton>
                {t("uploadTitle")}
            </DialogTitle>

            {state === "sent" ? (
                <DialogContent
                    sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}
                >
                    <span className="xmas-icon">
                        <Check />
                    </span>
                    <span className="xmas-name">{t("sentTitle", { author: author.trim() })}</span>
                    <span className="xmas-muted">{t("sentText")}</span>
                    <Button className="xmas-button primary" onClick={onClose} sx={{ marginTop: 1 }}>
                        {t("close")}
                    </Button>
                </DialogContent>
            ) : (
                <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <ButtonBase
                        component="label"
                        className="xmas-card"
                        sx={{
                            flexShrink: 0,
                            flexDirection: "column",
                            gap: 1,
                            aspectRatio: "16 / 9",
                            overflow: "hidden",
                            "& img": { width: "100%", height: "100%", objectFit: "cover" },
                        }}
                    >
                        {preview ? (
                            <img src={preview} alt="" />
                        ) : (
                            <>
                                <span className="xmas-icon">
                                    <AddAPhotoOutlined />
                                </span>
                                <span className="xmas-name">{t("pickPhoto")}</span>
                            </>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(event) => {
                                const picked = event.target.files?.[0];
                                if (!picked) return;

                                setFile(picked);
                                setPreview(URL.createObjectURL(picked));
                            }}
                        />
                    </ButtonBase>

                    {page.vehicles.length > 1 && (
                        <TextField
                            select
                            size="small"
                            label={t("vehicle")}
                            value={vehicle}
                            onChange={(event) => setVehicle(event.target.value)}
                        >
                            {page.vehicles.map((option) => (
                                <MenuItem
                                    key={christmasKey(option.city, option.id)}
                                    value={christmasKey(option.city, option.id)}
                                >
                                    {option.name}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}

                    <TextField
                        size="small"
                        label={t("author")}
                        value={author}
                        onChange={(event) => setAuthor(event.target.value.slice(0, AUTHOR_MAX))}
                    />
                    <TextField
                        size="small"
                        label={t("description")}
                        value={description}
                        onChange={(event) => setDescription(event.target.value.slice(0, DESCRIPTION_MAX))}
                        multiline
                        minRows={2}
                    />

                    <FormControlLabel
                        control={
                            <Checkbox checked={consent} onChange={(_, checked) => setConsent(checked)} />
                        }
                        label={<span className="xmas-muted">{t("consent")}</span>}
                    />

                    {state !== "idle" && state !== "sending" && (
                        <span className="xmas-muted" style={{ color: DELAY_COLORS.delayed }}>
                            {t(`errors.${state}`, { defaultValue: t("errors.UNKNOWN_ERROR") })}
                        </span>
                    )}

                    <Button
                        className="xmas-button primary"
                        disabled={!file || !author.trim() || !consent || state === "sending"}
                        onClick={send}
                    >
                        {state === "sending" ? t("sending") : t("send")}
                    </Button>
                </DialogContent>
            )}
        </Dialog>
    );
};
