import useBackendStore from "@/hooks/useBackendStore";
import { encodePath } from "./encodedPath";

const SESSION_RENEW_AFTER = 23 * 60 * 60_000; // ms, the backend refuses a session after 24 h

let step = 0;

// until the first handshake has settled, failed or not
export const waitForSession = () =>
    new Promise<void>((resolve) => {
        if (useBackendStore.getState().synced) return resolve();

        const unsubscribe = useBackendStore.subscribe(({ synced }) => {
            if (!synced) return;
            unsubscribe();
            resolve();
        });
    });

// a city route asked encoded behind this run's session, `hash` being the X-Hash of the copy kept of its answer
export const sessionUrl = (url: string, hash?: string): string => {
    const { session, sessionAt, renewSession } = useBackendStore.getState();

    if (!session || Date.now() - sessionAt > SESSION_RENEW_AFTER) {
        renewSession();
        return url;
    }

    const pathAt = url.indexOf("/", `${Gay.base}/api6.1/`.length) + 1; // past the city
    const encoded = encodePath(session, step, url.slice(pathAt), hash);
    step = (step + 1) & 0xffff;

    return `${url.slice(0, pathAt)}${encoded}`;
};
