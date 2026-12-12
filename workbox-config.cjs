module.exports = {
    globDirectory: "dist/",
    globPatterns: ["**/*.{js,css,html,png,svg,jpg,jpeg,json}"],
    swDest: "dist/service-worker.js",
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    runtimeCaching: [
        {
            urlPattern: /^https:\/\/tiles\.openfreemap\.org\/(?:sprites|fonts)\//,
            handler: "CacheFirst",
            options: {
                cacheName: "map-assets",
                expiration: {
                    maxEntries: 200,
                    maxAgeSeconds: 30 * 24 * 60 * 60,
                },
                cacheableResponse: { statuses: [200] },
            },
        },
        {
            urlPattern: /^https:\/\/tiles\.openfreemap\.org\/planet$/,
            handler: "StaleWhileRevalidate",
            options: {
                cacheName: "map-assets",
                cacheableResponse: { statuses: [200] },
            },
        },
        // the tile URL contains the data version, so a cached tile never goes stale
        {
            urlPattern: /^https:\/\/tiles\.openfreemap\.org\/planet\/.+\.pbf$/,
            handler: "CacheFirst",
            options: {
                cacheName: "map-tiles",
                expiration: {
                    maxEntries: 1000,
                    maxAgeSeconds: 14 * 24 * 60 * 60,
                    purgeOnQuotaError: true,
                },
                cacheableResponse: { statuses: [200] },
            },
        },
        {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
            handler: "StaleWhileRevalidate",
            options: {
                cacheName: "font-styles",
                cacheableResponse: { statuses: [0, 200] },
            },
        },
        // a function, not a RegExp: Workbox matches a RegExp against a cross-origin URL only when it
        // matches from the start, so /\.woff2$/ would skip fonts.gstatic.com
        {
            urlPattern: ({ url }) => url.pathname.endsWith(".woff2"),
            handler: "CacheFirst",
            options: {
                cacheName: "fonts",
                expiration: {
                    maxEntries: 30,
                    maxAgeSeconds: 365 * 24 * 60 * 60,
                },
                cacheableResponse: { statuses: [0, 200] },
            },
        },
        {
            urlPattern: /\.(?:js|css)$/,
            handler: "CacheFirst",
            options: {
                cacheName: "static-resources",
                expiration: {
                    maxEntries: 50,
                    maxAgeSeconds: 30 * 24 * 60 * 60,
                },
            },
        },
        {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
            handler: "CacheFirst",
            options: {
                cacheName: "image-cache",
                expiration: {
                    maxEntries: 50,
                    maxAgeSeconds: 30 * 24 * 60 * 60,
                },
            },
        },
    ],
    navigateFallback: "/index.html",
    navigateFallbackDenylist: [/\.pdf$/],
};
