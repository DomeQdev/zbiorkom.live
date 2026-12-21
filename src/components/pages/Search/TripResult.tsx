import VehicleHeadsign from "@/sheet/Trip/TripHeadsign";
import { ListItemButton, ListItemText } from "@mui/material";
import { EBrigadeRef, ETrip, Trip } from "typings";
import { Link, useParams } from "react-router-dom";
import { buildCitySuffix, getTime } from "@/util/tools";

type Props = {
    trip: Trip;
    borderTop?: boolean;
    borderBottom?: boolean;
};

export default ({ trip, borderTop, borderBottom }: Props) => {
    const { city: routeCity } = useParams();
    const start = trip[ETrip.firstStop]![1];

    return (
        <ListItemButton
            component={Link}
            to={
                `../trip/${encodeURIComponent(trip[ETrip.id])}` + buildCitySuffix(trip[ETrip.city], routeCity)
            }
            state={-2}
            sx={{
                mx: 1,
                borderRadius: 0.4,
                backgroundColor: "background.paper",
                borderTopLeftRadius: borderTop ? 16 : undefined,
                borderTopRightRadius: borderTop ? 16 : undefined,
                borderBottomLeftRadius: borderBottom ? 16 : undefined,
                borderBottomRightRadius: borderBottom ? 16 : undefined,
                "&:hover": {
                    backgroundColor: "background.paper",
                },
            }}
        >
            <ListItemText
                primary={
                    <VehicleHeadsign
                        route={trip[ETrip.route]}
                        shortName={trip[ETrip.brigade]?.[EBrigadeRef.shortName]}
                        headsign={trip[ETrip.headsign]}
                        fontSize="0.92em"
                    />
                }
                secondary={[
                    new Date(start).toLocaleDateString(),
                    [getTime(start), getTime(trip[ETrip.lastStop]![1])].join(" - "),
                ].join(", ")}
                secondaryTypographyProps={{
                    display: "flex",
                    alignItems: "center",
                    fontSize: "0.8em",
                    mt: 0.3,
                    gap: 0.5,
                }}
            />
        </ListItemButton>
    );
};
