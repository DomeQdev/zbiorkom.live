import { Layer, LayerProps, Source } from "@vis.gl/react-maplibre";

export default ({ dots }: { dots: GeoJSON.FeatureCollection<GeoJSON.MultiPoint> }) => {
    const layerStyle: LayerProps = {
        id: "dots",
        type: "circle",
        paint: {
            "circle-radius": 4,
            "circle-color": ["get", "color"],
        },
    };

    return (
        <Source type="geojson" data={dots}>
            <Layer {...layerStyle} />
        </Source>
    );
};
