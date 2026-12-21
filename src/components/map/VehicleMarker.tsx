import { ArrowUpward } from "@mui/icons-material";
import Icon from "@/ui/Icon";
import { Marker } from "@vis.gl/react-maplibre";
import { ERoute, EVehicle, Vehicle } from "typings";
import { parseVehicleId, vehicleLabel } from "@/util/tools";
import ChristmasLights from "@/christmas/ChristmasLights";

type Props = {
    vehicle: Vehicle;
    showBrigade: boolean;
    showFleet: boolean;
    christmas?: boolean;
    onClick?: () => void;
};

export default ({ vehicle, showBrigade, showFleet, christmas, onClick }: Props) => {
    const { vehicleNumber } = parseVehicleId(vehicle[EVehicle.id]);
    const showFleetId = showFleet && !vehicleNumber.startsWith("_");
    const label = vehicleLabel(vehicle);

    return (
        <Marker
            longitude={vehicle[EVehicle.location][0]}
            latitude={vehicle[EVehicle.location][1]}
            style={{ zIndex: christmas ? 4 : 3 }}
            onClick={onClick}
        >
            <div
                className={`vehicle marker${christmas ? " christmas" : ""}`}
                style={{
                    background: vehicle[EVehicle.route][ERoute.color],
                    position: "relative",
                    overflow: "visible",
                }}
            >
                {christmas && (
                    <>
                        <svg
                            className="xmas-snowcap"
                            viewBox="0 0 60 9"
                            preserveAspectRatio="none"
                            aria-hidden
                        >
                            <path d="M2 5Q2 0 8 0H52Q58 0 58 5 58 8 55 8 52 8 51 5.5 49 4 46 5.5 44 9 40 6 36 4 32 5.5 29 9 25 6 21 4 17 5.5 14 8.5 10 6 8 4 6 6 5 8 3.5 8 2 8 2 5Z" />
                        </svg>
                        <i className="xmas-flake" style={{ left: "18%" }} aria-hidden />
                        <i
                            className="xmas-flake"
                            style={{ left: "52%", animationDelay: "0.9s" }}
                            aria-hidden
                        />
                        <i
                            className="xmas-flake"
                            style={{ left: "84%", animationDelay: "1.6s" }}
                            aria-hidden
                        />
                        <ChristmasLights bulbs={5} className="xmas-marker-lights" />
                    </>
                )}
                {vehicle[EVehicle.bearing] !== null && (
                    <ArrowUpward
                        sx={{
                            transition: "transform 0.5s",
                        }}
                        style={{
                            transform: `rotate(${vehicle[EVehicle.bearing]}deg)`,
                        }}
                    />
                )}
                <svg viewBox="0 0 24 24" width="1em" fill="currentColor">
                    <Icon
                        type={vehicle[EVehicle.route][ERoute.type]}
                        city={vehicle[EVehicle.route][ERoute.city]}
                        agency={vehicle[EVehicle.route][ERoute.agency]}
                    />
                </svg>
                <b>{vehicle[EVehicle.route][ERoute.name]}</b>
                <span>
                    {showBrigade && label ? `/${label}` : ""}
                    {showFleetId ? `/${vehicleNumber}` : ""}
                </span>
            </div>
        </Marker>
    );
};
