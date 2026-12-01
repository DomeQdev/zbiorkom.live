import {
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    Fade,
    IconButton,
    InputAdornment,
    ListSubheader,
    TextField,
} from "@mui/material";
import { ArrowBack, HighlightOff, Report, SearchOff } from "@mui/icons-material";
import Alert from "@/ui/Alert";
import { useRef, useState, useMemo } from "react";
import { GroupedVirtuoso } from "react-virtuoso";
import { useParams } from "react-router-dom";
import Result from "./Result";
import { useTranslation } from "react-i18next";
import useGoBack from "@/hooks/useGoBack";
import SearchInfo from "./SearchInfo";
import useSearchState from "@/hooks/useSearchState";
import { useQuerySearch } from "@/hooks/useQuerySearch";
import { SearchItem, SearchSection } from "typings";

const VirtuosoComponents = {
    TopItemList: (props: any) => (
        <div
            {...props}
            style={{
                ...props.style,
                position: "unset",
            }}
        >
            {props.children}
        </div>
    ),
};

export default () => {
    const [expandedStop, setExpandedStop] = useState<string | undefined>();
    const [search, setSearch] = useSearchState("query", "");
    const searchInput = useRef<HTMLInputElement>(null);
    const { t } = useTranslation("Search");
    const { city } = useParams();
    const goBack = useGoBack();

    const { data, isLoading, error } = useQuerySearch({ city: city!, search });

    const { results, groups, groupNames } = useMemo(() => {
        const results: SearchItem[] = [];
        const groups: number[] = [];
        const groupNames: SearchSection["kind"][] = [];

        for (const section of data ?? []) {
            let items: SearchItem[] = [];
            if (section.kind === "stops") items = section.results.map((stop) => ({ stop }));
            if (section.kind === "routes") items = section.results.map((route) => ({ route }));
            if (section.kind === "vehicles") items = section.results.map((vehicle) => ({ vehicle }));
            if (section.kind === "trips") items = section.results.map(({ trip }) => ({ trip }));
            if (!items.length) continue;

            items[0].borderTop = true;
            items[items.length - 1].borderBottom = true;
            results.push(...items);
            groups.push(items.length);
            groupNames.push(section.kind);
        }

        return { results, groups, groupNames };
    }, [data]);

    return (
        <Dialog
            open
            onClose={() => goBack()}
            fullWidth={window.innerWidth > 600}
            fullScreen={window.innerWidth <= 600}
            sx={(theme) => ({
                "& .MuiDialog-paper": {
                    [theme.breakpoints.up("sm")]: {
                        height: "70%",
                    },
                },
            })}
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 0.5,
                    p: 1,
                }}
            >
                <IconButton onClick={() => goBack({ ignoreState: true })}>
                    <ArrowBack />
                </IconButton>
                <TextField
                    autoFocus
                    fullWidth
                    size="small"
                    placeholder="Szukaj"
                    inputRef={searchInput}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    slotProps={{
                        input: {
                            autoComplete: "off",
                            autoCapitalize: "off",
                            endAdornment: (
                                <Fade in={!!search}>
                                    <InputAdornment position="end">
                                        {isLoading ? (
                                            <CircularProgress
                                                sx={{
                                                    color: "text.secondary",
                                                }}
                                                size={20}
                                            />
                                        ) : (
                                            <IconButton
                                                onClick={() => {
                                                    setSearch("");
                                                    searchInput.current?.focus();
                                                }}
                                                edge="end"
                                            >
                                                <HighlightOff />
                                            </IconButton>
                                        )}
                                    </InputAdornment>
                                </Fade>
                            ),
                        },
                    }}
                />
            </DialogTitle>

            <DialogContent
                sx={{
                    p: 0,
                }}
            >
                {!search.length && <SearchInfo />}
                {!!search.length && error && !isLoading && (
                    <Alert
                        Icon={Report}
                        title={t("loadError", { ns: "Shared" })}
                        description={String((error as Error).message ?? error)}
                        color="error"
                    />
                )}
                {!!search.length && !error && !isLoading && data && !results.length && (
                    <Alert Icon={SearchOff} title={t("noResults", { ns: "Executions" })} color="error" />
                )}
                {!!search.length && !!results.length && (
                    <GroupedVirtuoso
                        style={{ height: "100%" }}
                        groupCounts={groups}
                        groupContent={(index) => (
                            <ListSubheader
                                sx={{
                                    backgroundColor: "transparent",
                                    lineHeight: 3,
                                }}
                                disableSticky
                            >
                                {t(groupNames[index])}
                            </ListSubheader>
                        )}
                        itemContent={(index) => (
                            <Result
                                item={results[index]}
                                lastItem={index === results.length - 1}
                                expandedStop={expandedStop}
                                setExpandedStop={setExpandedStop}
                            />
                        )}
                        components={VirtuosoComponents}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
};
