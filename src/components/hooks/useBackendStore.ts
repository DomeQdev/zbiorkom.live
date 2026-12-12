import { BackendError, BackendErrorKind, loadCachedCities, loadCities } from "cities";
import { create } from "zustand";

type BackendState = {
    status: "loading" | "ready" | "error";
    errorKind: BackendErrorKind;
    failed: boolean;
    // bumped when cities first load — remounts the router so the freshly loaded cities are used
    version: number;
    load: () => Promise<void>;
};

const hasCache = loadCachedCities();

const useBackendStore = create<BackendState>((set, get) => ({
    status: hasCache ? "ready" : "loading",
    errorKind: "unknown",
    failed: false,
    version: 0,

    load: async () => {
        const wasReady = get().status === "ready";
        if (!wasReady) set({ status: "loading" });

        try {
            await loadCities();

            set({
                status: "ready",
                failed: false,
                version: wasReady ? get().version : get().version + 1,
            });
        } catch (error) {
            if (wasReady) return;

            set({
                status: "error",
                failed: true,
                errorKind: error instanceof BackendError ? error.kind : "unknown",
            });
        }
    },
}));

export default useBackendStore;
