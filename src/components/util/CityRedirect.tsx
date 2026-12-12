import { memo, useEffect } from "react";
import cities from "cities";
import useBackendStore from "@/hooks/useBackendStore";

export default memo(() => {
    const ready = useBackendStore((state) => state.status === "ready");
    const synced = useBackendStore((state) => state.synced);

    useEffect(() => {
        if (!ready) return;

        const city = localStorage.getItem("city");

        if (city && cities[city]) window.location.replace(`/${city}`);
        // the saved city may be missing only from the stale cached list: wait for the refresh
        else if (!city || synced) window.location.replace("/cities");
    }, [ready, synced]);

    return null;
});
