import { BackendError, BackendErrorKind, loadCachedCities, loadCities } from "cities";
import { create } from "zustand";

type BackendState = {
    status: "loading" | "ready" | "error";
    errorKind: BackendErrorKind;
    failed: boolean;
    // true once a network load has settled (succeeded or failed). Until then the city list may come
    // from the localStorage cache and be stale, so "city not found" must not be acted on yet.
    synced: boolean;
    // bumped when cities first load — remounts the router so the freshly loaded cities are used
    version: number;
    session: string | null; // this run's, never stored
    sessionAt: number; // epoch ms it came in at
    load: () => Promise<void>;
    renewSession: () => void;
};

const hasCache = loadCachedCities();
let renewing = false;

const useBackendStore = create<BackendState>((set, get) => ({
    status: hasCache ? "ready" : "loading",
    errorKind: "unknown",
    failed: false,
    synced: false,
    version: 0,
    session: null,
    sessionAt: 0,

    load: async () => {
        const wasReady = get().status === "ready";
        if (!wasReady) set({ status: "loading" });

        try {
            const session = await loadCities();

            set({
                status: "ready",
                failed: false,
                synced: true,
                version: wasReady ? get().version : get().version + 1,
                session,
                sessionAt: Date.now(),
            });
        } catch (error) {
            if (wasReady) {
                set({ synced: true });
                return;
            }

            set({
                status: "error",
                failed: true,
                synced: true,
                errorKind: error instanceof BackendError ? error.kind : "unknown",
            });
        }
    },

    // the backend refuses a session a day old; until a new one is in, requests go by their plain url
    renewSession: () => {
        if (renewing) return;
        renewing = true;

        loadCities()
            .then((session) => set({ session, sessionAt: Date.now() }))
            .catch(() => {}) // the next request asks again
            .finally(() => {
                renewing = false;
            });
    },
}));

export default useBackendStore;
