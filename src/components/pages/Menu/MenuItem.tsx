import { ListItemButton, ListItemIcon, ListItemText } from "@mui/material";
import { ReactElement } from "react";

type Props = {
    icon: ReactElement;
    outlinedIcon: ReactElement;
    name: string;
    active: boolean;
    onClick: () => void;
};

export default ({ icon, outlinedIcon, name, active, onClick }: Props) => {
    return (
        <ListItemButton
            aria-current={active ? "page" : undefined}
            sx={{
                backgroundColor: active ? "primary.main" : "transparent",
                color: active ? "primary.contrastText" : "text.primary",
                borderRadius: 6,
                pointerEvents: active ? "none" : "auto",
                padding: "10px 16px",
                transition: "background-color 150ms ease, color 150ms ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1)",
                "&:hover": {
                    backgroundColor: active ? "primary.main" : "action.hover",
                },
                "&:active": {
                    transform: "scale(0.97)",
                },
                "@media (prefers-reduced-motion: reduce)": {
                    transition: "background-color 150ms ease, color 150ms ease",
                    "&:active": { transform: "none" },
                },
            }}
            onClick={onClick}
        >
            <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{active ? icon : outlinedIcon}</ListItemIcon>
            <ListItemText
                primary={name}
                slotProps={{ primary: { sx: { fontSize: 15, fontWeight: active ? 500 : 400 } } }}
            />
        </ListItemButton>
    );
};
