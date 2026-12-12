import { Public } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { City } from "typings";

// Backend category (the country folder a city lives in) → ISO 3166-1 alpha-2 code.
const CATEGORY_CODES: Record<string, string> = {
    poland: "PL",
    czechia: "CZ",
    denmark: "DK",
    estonia: "EE",
    finland: "FI",
    germany: "DE",
    iceland: "IS",
    lithuania: "LT",
    netherlands: "NL",
    sweden: "SE",
    switzerland: "CH",
};

const CODE_CATEGORIES = Object.fromEntries(Object.entries(CATEGORY_CODES).map(([cat, code]) => [code, cat]));

// Guesses the user's country while the IP lookup is unavailable (e.g. on localhost).
const TIMEZONE_CODES: Record<string, string> = {
    "Europe/Warsaw": "PL",
    "Europe/Prague": "CZ",
    "Europe/Copenhagen": "DK",
    "Europe/Tallinn": "EE",
    "Europe/Helsinki": "FI",
    "Europe/Berlin": "DE",
    "Atlantic/Reykjavik": "IS",
    "Europe/Vilnius": "LT",
    "Europe/Amsterdam": "NL",
    "Europe/Stockholm": "SE",
    "Europe/Zurich": "CH",
};

const DEFAULT_COUNTRY = "poland";

export const countryOf = (city: City): string => city.category || "other";

const countryCode = (country: string): string | undefined => CATEGORY_CODES[country];

export const countryName = (country: string, language: string): string => {
    const code = countryCode(country);

    if (code) {
        try {
            const name = new Intl.DisplayNames([language], { type: "region" }).of(code);
            if (name) return name;
        } catch {}
    }

    return country.charAt(0).toUpperCase() + country.slice(1);
};

export type CountryGroup = { country: string; cities: City[] };

export const groupByCountry = (cities: City[]): CountryGroup[] => {
    const groups = new Map<string, City[]>();

    for (const city of cities) {
        const country = countryOf(city);
        if (!groups.has(country)) groups.set(country, []);
        groups.get(country)!.push(city);
    }

    return [...groups].map(([country, cities]) => ({ country, cities }));
};

const COUNTRY_KEY = "countryCode";

const guessCodeLocally = (): string | undefined => {
    try {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (TIMEZONE_CODES[timezone]) return TIMEZONE_CODES[timezone];
    } catch {}

    const region = navigator.language.split("-")[1]?.toUpperCase();
    return region && CODE_CATEGORIES[region] ? region : undefined;
};

let lookup: Promise<string | undefined> | undefined;

// Cloudflare answers /cdn-cgi/trace on our own domain with the visitor's country ("loc=PL").
const lookupCodeByIp = () =>
    (lookup ??= (async () => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);

        try {
            const res = await fetch("/cdn-cgi/trace", { cache: "no-store", signal: controller.signal });
            const loc = (await res.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
            if (loc) localStorage.setItem(COUNTRY_KEY, loc);
            return loc;
        } catch {
            return undefined;
        } finally {
            clearTimeout(timer);
        }
    })());

/** The user's country among `available` ones: by IP, else by the browser's timezone, else the default. */
export const useUserCountry = (available: string[]): string => {
    const pick = (code?: string) => {
        const country = code && CODE_CATEGORIES[code];
        if (country && available.includes(country)) return country;
        return available.includes(DEFAULT_COUNTRY) ? DEFAULT_COUNTRY : available[0];
    };

    const [code, setCode] = useState(() => localStorage.getItem(COUNTRY_KEY) || guessCodeLocally());

    useEffect(() => {
        let active = true;
        lookupCodeByIp().then((loc) => active && loc && setCode(loc));

        return () => {
            active = false;
        };
    }, []);

    return pick(code);
};

const stripes = (colors: string[]) => (
    <>
        {colors.map((color, i) => (
            <rect
                key={i}
                x={0}
                y={(20 / colors.length) * i}
                width={30}
                height={20 / colors.length}
                fill={color}
            />
        ))}
    </>
);

const nordic = (background: string, cross: string, inner?: string) => (
    <>
        <rect width={30} height={20} fill={background} />
        <rect x={8} width={inner ? 6 : 4} height={20} fill={cross} />
        <rect y={inner ? 7 : 8} width={30} height={inner ? 6 : 4} fill={cross} />
        {inner && (
            <>
                <rect x={9.5} width={3} height={20} fill={inner} />
                <rect y={8.5} width={30} height={3} fill={inner} />
            </>
        )}
    </>
);

const FLAGS: Record<string, React.ReactNode> = {
    PL: stripes(["#ffffff", "#dc143c"]),
    CZ: (
        <>
            {stripes(["#ffffff", "#d7141a"])}
            <path d="M0 0 L15 10 L0 20 Z" fill="#11457e" />
        </>
    ),
    DK: nordic("#c8102e", "#ffffff"),
    SE: nordic("#006aa7", "#fecc02"),
    FI: nordic("#ffffff", "#002f6c"),
    IS: nordic("#02529c", "#ffffff", "#dc1e35"),
    EE: stripes(["#0072ce", "#000000", "#ffffff"]),
    LT: stripes(["#fdb913", "#006a44", "#c1272d"]),
    NL: stripes(["#ae1c28", "#ffffff", "#21468b"]),
    DE: stripes(["#000000", "#dd0000", "#ffce00"]),
    CH: (
        <>
            <rect width={30} height={20} fill="#da291c" />
            <rect x={13} y={4} width={4} height={12} fill="#ffffff" />
            <rect x={9} y={8} width={12} height={4} fill="#ffffff" />
        </>
    ),
};

export const Flag = ({ country, size = 20 }: { country: string; size?: number }) => {
    const code = countryCode(country);
    const flag = code && FLAGS[code];

    if (!flag) return <Public sx={{ width: size, height: size, color: "#c4c7c5" }} />;

    return (
        <svg
            viewBox="0 0 30 20"
            width={size}
            height={(size * 2) / 3}
            style={{
                borderRadius: 3,
                overflow: "hidden",
                flexShrink: 0,
                boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.12)",
            }}
            aria-hidden
        >
            {flag}
        </svg>
    );
};
