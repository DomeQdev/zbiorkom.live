import { create } from "zustand";
import { mapStyles } from "@/map/mapStyle";

export type MapStyleId = keyof typeof mapStyles;

interface MapStyleState {
    selectedStyle: string;
    selectStyle: (style: MapStyleId) => void;
}

export const useMapStyleStore = create<MapStyleState>((set) => ({
    selectedStyle: localStorage.getItem("mapStyle") || "basic",
    selectStyle: (style) => {
        localStorage.setItem("mapStyle", style);
        set({ selectedStyle: style });
    },
}));
