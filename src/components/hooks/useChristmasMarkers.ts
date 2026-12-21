import { useEffect, useRef } from "react";
import { EVehicle, Vehicle } from "typings";
import { christmasKey, useQueryChristmasPages } from "./useQueryChristmas";

const vehicleKey = (vehicle: Vehicle) => christmasKey(vehicle[EVehicle.city], vehicle[EVehicle.id]);

// The christmas vehicles the map's stream leaves out. They are polled less often than the stream
// updates, so a vehicle that has just left the stream stays where the stream last had it until
// a newer poll comes, instead of jumping back.
export default (city: string, vehicles: Vehicle[], enabled: boolean): Vehicle[] => {
    const { data: pages, dataUpdatedAt } = useQueryChristmasPages();
    const streamed = useRef(new Map<string, { vehicle: Vehicle; at: number }>());

    useEffect(() => {
        const at = Date.now();
        vehicles.forEach((vehicle) => streamed.current.set(vehicleKey(vehicle), { vehicle, at }));
    }, [vehicles]);

    if (!enabled || !pages) return [];

    const shown = new Set(vehicles.map(vehicleKey));
    const missing: Vehicle[] = [];

    for (const page of pages) {
        if (!page.cities.includes(city)) continue;

        for (const { city: vehicleCity, id, position } of page.vehicles) {
            const key = christmasKey(vehicleCity, id);
            if (shown.has(key)) continue;
            shown.add(key); // a vehicle can be on more than one page

            const last = streamed.current.get(key);
            const newest = last && last.at > dataUpdatedAt ? last.vehicle : position;
            if (newest) missing.push(newest);
        }
    }

    return missing;
};
