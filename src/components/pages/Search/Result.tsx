import { EStop, EStopGroup, SearchItem } from "typings";
import RouteResult from "./RouteResult";
import StopResult from "./StopResult";
import VehicleResult from "./VehicleResult";
import StationResult from "./StationResult";
import TripResult from "./TripResult";

type Props = {
    item: SearchItem;
    lastItem?: boolean;
    expandedStop?: string;
    setExpandedStop: (name?: string) => void;
};

export default ({ item, lastItem, expandedStop, setExpandedStop }: Props) => {
    return (
        <div style={{ paddingBottom: lastItem ? 10 : 2 }}>
            <Result item={item} expandedStop={expandedStop} setExpandedStop={setExpandedStop} />
        </div>
    );
};

const Result = ({ item, expandedStop, setExpandedStop }: Props) => {
    switch (true) {
        case !!item.route:
            return (
                <RouteResult route={item.route} borderTop={item.borderTop} borderBottom={item.borderBottom} />
            );
        case !!item.stop && item.stop[EStopGroup.stops].every((stop) => stop[EStop.city] === "pkp"):
            return (
                <StationResult
                    station={item.stop[EStopGroup.stops][0]}
                    borderTop={item.borderTop}
                    borderBottom={item.borderBottom}
                />
            );
        case !!item.stop:
            return (
                <StopResult
                    stop={item.stop}
                    borderTop={item.borderTop}
                    borderBottom={item.borderBottom}
                    isExpanded={expandedStop === item.stop[EStopGroup.stops][0][EStop.id]}
                    setExpandedStop={setExpandedStop}
                />
            );
        case !!item.vehicle:
            return (
                <VehicleResult
                    vehicle={item.vehicle}
                    borderTop={item.borderTop}
                    borderBottom={item.borderBottom}
                />
            );
        case !!item.trip:
            return (
                <TripResult trip={item.trip} borderTop={item.borderTop} borderBottom={item.borderBottom} />
            );
        default:
            return null;
    }
};
