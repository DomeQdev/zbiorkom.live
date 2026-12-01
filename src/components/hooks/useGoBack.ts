import { useEffect } from "react";
import { useMap } from "@vis.gl/react-maplibre";
import { useLocation, useNavigate, useParams } from "react-router-dom";

// the history entry the map was entered with: going back from it would leave the map
// (e.g. to /swiateczne-pojazdy), so closing anything there lands on the map instead
let mapEntryKey: string | undefined;

export const useMapEntry = () => {
    const { key } = useLocation();

    useEffect(() => {
        mapEntryKey = key;
        return () => {
            mapEntryKey = undefined;
        };
    }, []);
};

export default () => {
    const { key, state } = useLocation();
    const { current: map } = useMap();
    const navigate = useNavigate();
    const { city } = useParams();

    const currentHistory = window.history.length - window.historyLength;

    return ({ ignoreState = false }: { ignoreState?: boolean } = {}) => {
        if (
            !key ||
            key === "default" ||
            key === mapEntryKey ||
            (Math.abs(state) > currentHistory && !ignoreState)
        ) {
            navigate(`/${city}/`);

            if (map && map.getZoom() < 15) map.flyTo({ zoom: 15 });
        } else {
            navigate(ignoreState ? -1 : state || -1);
        }
    };
};
