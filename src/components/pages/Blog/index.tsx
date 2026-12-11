import { Outlet } from "react-router-dom";
import { Dialog } from "@mui/material";
import { memo } from "react";

import "./blog.css";

export default memo(() => {
    return (
        <Dialog
            open
            fullScreen
            sx={{
                "& .MuiDialog-paper": {
                    backgroundColor: "background.default",
                    color: "text.primary",
                },
            }}
        >
            <Outlet />
        </Dialog>
    );
});
