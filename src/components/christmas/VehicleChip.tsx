import Icon from "@/ui/Icon";
import { parseVehicleId } from "@/util/tools";
import { VehicleType } from "typings";

import "@/pages/Executions/executions.css";

export default ({ city, id }: { city: string; id: string }) => {
    const vehicle = parseVehicleId(id);

    return (
        <span
            className="execVehicleChip"
            style={{ backgroundColor: "var(--xmas-chip)", color: "var(--xmas-on-chip)" }}
        >
            <svg viewBox="0 0 24 24">
                <Icon type={+vehicle.vehicleType as VehicleType} city={city} agency={vehicle.agency} />
            </svg>
            {vehicle.vehicleNumber}
        </span>
    );
};
