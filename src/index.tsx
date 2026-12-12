import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ErrorBoundary from "@/pages/ErrorBoundary";
import { CssBaseline } from "@mui/material";
import ReactDOM from "react-dom/client";
import App from "./App";
import useBackendStore from "@/hooks/useBackendStore";
import cities from "cities";

import "./components/util/register";
import "./components/sheet/sheet.css";
import "./index.css";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnReconnect: false,
            refetchOnMount: false,
            refetchOnWindowFocus: false,
            retry: false,
        },
    },
});

// Must run before the router and the map read the URL, otherwise "/" needs a full reload to reach the city.
const redirectToSavedCity = () => {
    const city = localStorage.getItem("city");
    if (window.location.pathname !== "/" || !city || !cities[city]) return;

    const params = new URLSearchParams(window.location.search);
    params.delete("utm_source");
    const search = params.toString();

    window.history.replaceState(null, "", `/${city}${search ? `?${search}` : ""}`);
};

redirectToSavedCity();

import("maplibre-gl").then(({ prewarm }) => prewarm());

window.historyLength = window.history.length;

useBackendStore.getState().load();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
            <CssBaseline />
            <App />
        </ErrorBoundary>
    </QueryClientProvider>,
);
