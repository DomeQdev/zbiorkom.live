import {
    Box,
    Button,
    IconButton,
    InputAdornment,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    TextField,
    Typography,
} from "@mui/material";
import { ExpandMore, MapOutlined, NavigateNext, Search, Star, StarOutline } from "@mui/icons-material";
import { CountryGroup, countryName, countryOf, Flag, groupByCountry, useUserCountry } from "./countries";
import { City } from "typings";
import { normalizeSearch } from "@/util/tools";
import { useTranslation } from "react-i18next";
import { useCallback, useMemo, useRef, useState } from "react";

const DISPLAY_AGENCY_LIMIT = 3;

const agencyNames = (city: City) => Object.entries(city.agencies || {});

export const filterCities = (cities: City[], needle: string): City[] => {
    const selectable = [...cities].sort((a, b) => a.name.localeCompare(b.name));

    // virtual cities are layers rather than places, so they stay out of the list
    // until someone types their id exactly
    if (!needle) return selectable.filter((city) => !city.virtual);

    return selectable.filter((city) => {
        if (city.virtual) return needle === normalizeSearch(city.id);

        return (
            normalizeSearch(city.name).includes(needle) ||
            agencyNames(city).some(
                ([, agency]) => agency.name && normalizeSearch(agency.name).includes(needle),
            )
        );
    });
};

type Props = {
    cities: City[];
    onCityClick: (city: City) => void;
    onShowMap: () => void;
};

export default ({ cities, onCityClick, onShowMap }: Props) => {
    const { t, i18n } = useTranslation("Settings");

    const [starredCities, setStarredCities] = useState<string[]>(
        JSON.parse(localStorage.getItem("starredCities") || "[]"),
    );
    const [search, setSearch] = useState("");

    const needle = normalizeSearch(search.trim());
    const filteredCities = useMemo(() => filterCities(cities, needle), [cities, needle]);
    const groups = useMemo(() => groupByCountry(filterCities(cities, "")), [cities]);
    const userCountry = useUserCountry(groups.map((group) => group.country));

    const ownGroup = groups.find((group) => group.country === userCountry);
    const otherGroups = groups
        .filter((group) => group !== ownGroup)
        .sort((a, b) => b.cities.length - a.cities.length || a.country.localeCompare(b.country));

    const toggleStar = (city: City) => {
        const newStarredCities = starredCities.includes(city.id)
            ? starredCities.filter((id) => id !== city.id)
            : [...starredCities, city.id];

        setStarredCities(newStarredCities);
        localStorage.setItem("starredCities", JSON.stringify(newStarredCities));
    };

    const rowProps = { needle, onCityClick, starredCities, toggleStar };

    return (
        <>
            <Box sx={{ display: "flex", gap: 1, px: 1 }}>
                <TextField
                    size="small"
                    placeholder={t("searchCities")}
                    fullWidth
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{
                        "& .MuiInputBase-root": {
                            backgroundColor: "#333",
                        },
                    }}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search />
                                </InputAdornment>
                            ),
                            autoComplete: "off",
                        },
                    }}
                />

                <Button
                    startIcon={<MapOutlined />}
                    onClick={onShowMap}
                    sx={{
                        flexShrink: 0,
                        paddingX: 2,
                        color: "#e3e3e3",
                        backgroundColor: "#333",
                        "&:hover": { backgroundColor: "#444" },
                    }}
                >
                    {t("showMap")}
                </Button>
            </Box>

            {needle ? (
                <CityList cities={filteredCities} {...rowProps} showFlag />
            ) : (
                <>
                    {starredCities.length > 0 && (
                        <StarredGrid
                            cities={filteredCities.filter((city) => starredCities.includes(city.id))}
                            {...rowProps}
                        />
                    )}

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                            alignItems: "start",
                            rowGap: 1,
                            marginTop: starredCities.length > 0 ? 0 : 1,
                        }}
                    >
                        {ownGroup && (
                            <Box>
                                <SectionHeader
                                    icon={<Flag country={ownGroup.country} />}
                                    title={countryName(ownGroup.country, i18n.language)}
                                    count={t("citiesCount", { count: ownGroup.cities.length })}
                                />
                                <CityList cities={ownGroup.cities} {...rowProps} />
                            </Box>
                        )}

                        {otherGroups.length > 0 && (
                            <Box>
                                <SectionHeader title={t(ownGroup ? "otherCountries" : "countries")} />
                                <CountryAccordion groups={otherGroups} {...rowProps} />
                            </Box>
                        )}
                    </Box>
                </>
            )}
        </>
    );
};

// Other countries, each a row that unfolds into its cities; one open at a time.
const CountryAccordion = ({ groups, ...rowProps }: RowProps & { groups: CountryGroup[] }) => {
    const { t, i18n } = useTranslation("Settings");
    const [expanded, setExpanded] = useState<string | null>(null);

    return (
        <List sx={listSx}>
            {groups.flatMap((group) => {
                const open = expanded === group.country;

                return [
                    <ListItemButton
                        key={group.country}
                        onClick={() => setExpanded(open ? null : group.country)}
                        aria-expanded={open}
                        sx={{ gap: 1.5 }}
                    >
                        <Flag country={group.country} />
                        <ListItemText primary={countryName(group.country, i18n.language)} />
                        <Typography variant="caption" sx={{ color: "#c4c7c5" }}>
                            {t("citiesCount", { count: group.cities.length })}
                        </Typography>
                        <ExpandMore
                            sx={{
                                transition: "transform 0.15s ease",
                                transform: open ? "rotate(180deg)" : "none",
                            }}
                        />
                    </ListItemButton>,
                    ...(open
                        ? group.cities.map((city) => (
                              <CityRow key={city.id} city={city} nested {...rowProps} />
                          ))
                        : []),
                ];
            })}
        </List>
    );
};

const SectionHeader = ({ icon, title, count }: { icon?: React.ReactNode; title: string; count?: string }) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            paddingX: 2,
            paddingTop: 1,
            color: "#c4c7c5",
        }}
    >
        {icon}
        <Typography variant="body2" sx={{ fontWeight: 600, flex: 1 }}>
            {title}
        </Typography>
        {count && <Typography variant="caption">{count}</Typography>}
    </Box>
);

const listSx = {
    display: "flex",
    flexDirection: "column",
    gap: 0.25,
    "& .MuiListItemButton-root": {
        backgroundColor: "#333",
        marginX: 1,
        borderRadius: 0,
        "&:hover": {
            backgroundColor: "#444",
            "& .MuiTypography-body1": {
                fontWeight: 600,
            },
            "& .city-next": {
                marginRight: -0.5,
            },
        },
    },
    "& .MuiListItemButton-root.nested": {
        backgroundColor: "#2e2f31",
        paddingLeft: 3,
        "&:hover": {
            backgroundColor: "#3d3e40",
        },
    },
    "& .MuiListItemButton-root:first-of-type": {
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    "& .MuiListItemButton-root:last-of-type": {
        borderBottomLeftRadius: 16,
        borderBottomRightRadius: 16,
    },
    "& .MuiTypography-body1": {
        transition: "font-weight 0.1s ease",
    },
    "& .MuiListItemIcon-root": {
        minWidth: 0,
        marginRight: 1,
        transition: "margin-right 0.15s ease",
    },
} as const;

const starredGridSx = {
    ...listSx,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    marginX: 1,
    "& .MuiListItemButton-root": {
        ...listSx["& .MuiListItemButton-root"],
        marginX: 0,
    },
    "& .MuiListItemText-root": {
        minWidth: 0,
    },
} as const;

// Which corners of tile `i` (of `n`, `columns` per row) are corners of the whole block.
const tileRadius = (i: number, n: number, columns: number) => {
    const rows = Math.ceil(n / columns);
    const lastRowStart = (rows - 1) * columns;
    const firstRowEnd = Math.min(columns, n) - 1;

    const topLeft = i === 0;
    const topRight = i === firstRowEnd;
    const bottomLeft = i === lastRowStart;
    // the last tile, and the row-end above a shorter last row, close off the bottom-right edge
    const bottomRight = i === n - 1 || (n % columns !== 0 && i === lastRowStart - 1);

    return [topLeft, topRight, bottomRight, bottomLeft].map((round) => (round ? "16px" : "0")).join(" ");
};

// Starred cities as tiles that wrap, as many per row as fit. Like the lists, the block as a whole is
// rounded, so the column count is measured to know which tiles sit in its corners.
const StarredGrid = ({ cities, ...rowProps }: RowProps & { cities: City[] }) => {
    const [columns, setColumns] = useState(1);
    const observer = useRef<ResizeObserver | null>(null);

    const measure = useCallback((grid: HTMLUListElement | null) => {
        observer.current?.disconnect();
        if (!grid) return;

        const update = () =>
            setColumns(Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").length));

        observer.current = new ResizeObserver(update);
        observer.current.observe(grid);
        update();
    }, []);

    return (
        <List ref={measure} sx={starredGridSx}>
            {cities.map((city, i) => (
                <CityRow
                    key={city.id}
                    city={city}
                    {...rowProps}
                    showFlag
                    compact
                    radius={tileRadius(i, cities.length, columns)}
                />
            ))}
        </List>
    );
};

type RowProps = {
    needle: string;
    onCityClick: Props["onCityClick"];
    starredCities: string[];
    toggleStar: (city: City) => void;
    showFlag?: boolean;
    // name only, without the agency chips
    compact?: boolean;
    // overrides the list's own first/last rounding
    radius?: string;
};

const CityList = ({ cities, ...rowProps }: RowProps & { cities: City[] }) => (
    <List sx={listSx}>
        {cities.map((city) => (
            <CityRow key={city.id} city={city} {...rowProps} />
        ))}
    </List>
);

const CityRow = ({
    city,
    needle,
    onCityClick,
    starredCities,
    toggleStar,
    showFlag,
    compact,
    radius,
    nested,
}: RowProps & { city: City; nested?: boolean }) => {
    const isStarred = starredCities.includes(city.id);

    return (
        <ListItemButton
            className={nested ? "nested" : undefined}
            style={radius ? { borderRadius: radius } : undefined}
            onClick={() => onCityClick(city)}
        >
            <IconButton
                size="small"
                aria-label="star"
                onClick={(e) => {
                    toggleStar(city);
                    e.stopPropagation();
                }}
                sx={{
                    marginLeft: -1,
                    marginRight: 1,
                    backgroundColor: isStarred ? "#534600" : "transparent",
                    color: isStarred ? "#f8e287" : "inherit",
                    transition: "background-color 0.15s ease, color 0.15s ease",
                    "&:hover": {
                        backgroundColor: isStarred ? "#534600" : "#444",
                        color: isStarred ? "#f8e287" : "inherit",
                    },
                }}
            >
                {isStarred ? <Star /> : <StarOutline />}
            </IconButton>

            <ListItemText
                primary={
                    <Box
                        component="span"
                        sx={{ display: "inline-flex", alignItems: "center", gap: 1, maxWidth: "100%" }}
                    >
                        {showFlag && <Flag country={countryOf(city)} size={18} />}
                        <Box
                            component="span"
                            sx={{
                                minWidth: 0,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {city.name}
                        </Box>
                        {city.showNewTag && (
                            <Typography
                                variant="caption"
                                sx={{
                                    backgroundColor: "#8fd88a",
                                    color: "#00390a",
                                    borderRadius: 0.5,
                                    fontWeight: "bolder",
                                    fontSize: 12,
                                    paddingX: 1,
                                    paddingY: 0.25,
                                }}
                            >
                                NEW
                            </Typography>
                        )}
                    </Box>
                }
                secondary={
                    !compact && agencyNames(city).length ? <Agencies city={city} needle={needle} /> : null
                }
                slotProps={{ secondary: { component: "div" } }}
            />

            <ListItemIcon className="city-next">
                <NavigateNext />
            </ListItemIcon>
        </ListItemButton>
    );
};

const Agencies = ({ city, needle }: { city: City; needle: string }) => {
    const { t } = useTranslation("Settings");

    const entries = agencyNames(city);
    const matchedSide = needle
        ? entries.filter(
              ([key, agency]) =>
                  key !== "default" && agency.name && normalizeSearch(agency.name).includes(needle),
          )
        : [];

    let prefix: string | null = null;
    let nameChips: string[];
    let extra: number;

    if (matchedSide.length > 0) {
        prefix = t("containsAgencies");
        nameChips = [matchedSide[0][1].name];
        extra = matchedSide.length - 1;
    } else {
        const carriers = entries.map(([, agency]) => agency.name).filter(Boolean);
        nameChips = carriers.slice(0, DISPLAY_AGENCY_LIMIT);
        extra = carriers.length - nameChips.length;
    }

    if (!prefix && !nameChips.length) return null;

    return (
        <Box
            sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 0.75,
                marginTop: 0.75,
                "& .MuiTypography-root": {
                    fontSize: 12,
                    lineHeight: 1.4,
                    color: "#c4c7c5",
                },
            }}
        >
            {prefix && <Typography variant="caption">{prefix}</Typography>}

            {nameChips.map((name) => (
                <Typography
                    key={name}
                    variant="caption"
                    sx={{
                        backgroundColor: "#292a2d",
                        borderRadius: 1,
                        paddingX: 1,
                        paddingY: 0.25,
                    }}
                >
                    {name}
                </Typography>
            ))}

            {extra > 0 && (
                <Typography
                    variant="caption"
                    sx={{
                        backgroundColor: "#444",
                        borderRadius: 1,
                        paddingX: 1,
                        paddingY: 0.25,
                    }}
                >
                    +{extra}
                </Typography>
            )}
        </Box>
    );
};
