import { Box, LinearProgress, ListItemText, Slide } from "@mui/material";
import { useTranslation } from "react-i18next";
import { Update } from "@mui/icons-material";
import { useEffect, useState } from "react";

export default () => {
    const [loadingUpdate, setLoadingUpdate] = useState<boolean>(!!window.swUpdating);
    const { t } = useTranslation("Updates");

    // The service worker itself is registered in index.html, this only shows its progress.
    useEffect(() => {
        window.appBooted = true;

        const onUpdating = () => setLoadingUpdate(true);
        const onSettled = () => setLoadingUpdate(false);
        window.addEventListener("sw-updating", onUpdating);
        window.addEventListener("sw-update-settled", onSettled);

        return () => {
            window.removeEventListener("sw-updating", onUpdating);
            window.removeEventListener("sw-update-settled", onSettled);
        };
    }, []);

    return (
        <Slide direction="down" in={loadingUpdate} mountOnEnter unmountOnExit>
            <Box
                sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 9999999,
                    margin: "24px auto",
                    borderRadius: 1,
                    backgroundColor: "background.paper",
                    color: "hsla(0, 0%, 100%, 0.9)",
                    width: "max-content",
                    height: "fit-content",
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 1,
                    padding: 1.5,
                }}
            >
                <Update
                    sx={{
                        backgroundColor: "primary.contrastText",
                        color: "primary.main",
                        fontSize: 40,
                        borderRadius: 1,
                        padding: 0.5,
                    }}
                />
                <ListItemText
                    primary={t("downloadingUpdate")}
                    secondary={<LinearProgress sx={{ width: "100%", mt: 0.5 }} />}
                />
            </Box>
        </Slide>
    );
};
