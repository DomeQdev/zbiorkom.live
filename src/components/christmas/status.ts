import { TFunction } from "i18next";
import { ChristmasLastSeen } from "typings";

const LOCALE = "pl"; // christmas texts are Polish only

export const formatSeenAt = (timestamp: number, t: TFunction) => {
    const time = new Date(timestamp).toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" });
    const days = Math.round(
        (new Date().setHours(0, 0, 0, 0) - new Date(timestamp).setHours(0, 0, 0, 0)) / 86_400_000,
    );

    if (days === 0) return t("today", { time });
    if (days === 1) return t("yesterday", { time });

    return `${new Date(timestamp).toLocaleDateString(LOCALE, { day: "numeric", month: "short" })}, ${time}`;
};

export const lastSeenText = (lastSeen: ChristmasLastSeen | undefined, t: TFunction) => {
    if (!lastSeen) return t("notSeenYet");

    return [
        t("lastSeen", { when: formatSeenAt(lastSeen.timestamp, t) }),
        lastSeen.stop && t("lastSeenStop", { stop: lastSeen.stop }),
    ]
        .filter(Boolean)
        .join(" · ");
};
