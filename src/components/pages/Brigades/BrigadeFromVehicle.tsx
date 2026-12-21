import { useParams } from "react-router-dom";
import Schedule from "./Schedule";
import { Dialog } from "@mui/material";
import useGoBack from "@/hooks/useGoBack";
import useVehicleStore from "@/hooks/useVehicleStore";
import { EBrigadeRef, ETrip, EVehicle } from "typings";
import { useShallow } from "zustand/react/shallow";
import { getCityFromUrl } from "@/util/tools";

import "./brigades.css";

export default () => {
    const [trip, vehicle] = useVehicleStore(useShallow((state) => [state.trip, state.vehicle]));
    const { city } = useParams();
    const goBack = useGoBack();

    return (
        <Dialog
            fullWidth={window.innerWidth > 600}
            fullScreen={window.innerWidth <= 600}
            open
            onClose={() => goBack()}
        >
            <Schedule
                city={getCityFromUrl(city)}
                route={trip?.[ETrip.route] ?? vehicle?.[EVehicle.route]}
                brigade={(trip?.[ETrip.brigade] ?? vehicle?.[EVehicle.brigade])?.[EBrigadeRef.id]}
            />
        </Dialog>
    );
};
