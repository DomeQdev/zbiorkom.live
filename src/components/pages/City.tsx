import { Outlet, useNavigate, useParams } from "react-router-dom";
import { LayersOutlined, Search, StarOutline } from "@mui/icons-material";
import Markers from "@/map/Markers";
import { Fab } from "@mui/material";
import Helm from "@/util/Helm";
import { useQueryChristmasPages } from "@/hooks/useQueryChristmas";
import ChristmasTree from "@/christmas/ChristmasTree";

export default () => {
    const navigate = useNavigate();
    const { city } = useParams();
    const { data: christmasPages } = useQueryChristmasPages();
    const hasChristmas = christmasPages?.some((page) => page.cities.includes(city!) && page.vehicles.length);

    return (
        <>
            <Helm variable="city" />

            <Fab
                color="primary"
                sx={{ position: "absolute", right: 16, top: 16 }}
                size="small"
                onClick={() => navigate(`/${city}/search`)}
            >
                <Search />
            </Fab>

            <Fab
                color="primary"
                sx={{ position: "absolute", right: 16, top: 16 * 7 }}
                size="small"
                onClick={() => navigate(`/${city}/favoriteStops`)}
            >
                <StarOutline />
            </Fab>

            <Fab
                sx={{ position: "absolute", right: 16, top: 16 * 10 }}
                color="primary"
                size="small"
                onClick={() => navigate(`/${city}/layers`)}
            >
                <LayersOutlined />
            </Fab>

            {hasChristmas && (
                <Fab
                    sx={{ position: "absolute", right: 16, top: 16 * 13 }}
                    color="primary"
                    size="small"
                    onClick={() => navigate(`/${city}/christmas`)}
                >
                    <ChristmasTree />
                </Fab>
            )}

            <Markers city={city!} />

            <Outlet />
        </>
    );
};
