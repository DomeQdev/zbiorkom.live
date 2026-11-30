import Icon, { defaultColors } from "@/ui/Icon";
import { EStop, Stop, VehicleType } from "typings";

const stationTypes = [
    VehicleType.Ferry,
    VehicleType.Train,
    VehicleType.Subway,
    VehicleType.AerialLift,
    VehicleType.Funicular,
    VehicleType.Monorail,
];

type Props = {
    stop: Stop;
    disablePadding?: boolean;
    useStopCodeAsIcon?: boolean;
};

export default ({ stop, disablePadding, useStopCodeAsIcon }: Props) => {
    const color = defaultColors[stop[EStop.types][0]];

    if (stop[EStop.types].some((type) => stationTypes.includes(type))) {
        return (
            <svg width="40" height="40" viewBox="0 0 40 40" style={{ cursor: "pointer" }}>
                <path
                    d="M24.251 5.313c6.602-2.867 13.303 3.833 10.436 10.436l-.474 1.092a7.93 7.93 0 0 0 0 6.32l.474 1.092c2.867 6.602-3.833 13.303-10.436 10.436l-1.092-.474a7.93 7.93 0 0 0-6.32 0l-1.092.474C9.145 37.556 2.444 30.856 5.311 24.253l.474-1.092a7.93 7.93 0 0 0 0-6.32l-.474-1.092C2.444 9.147 9.144 2.446 15.747 5.313l1.092.474a7.93 7.93 0 0 0 6.32 0z"
                    fill={color}
                />

                <g fill="hsla(0, 0%, 100%, 0.8)" transform="translate(8, 8)">
                    <Icon type={stop[EStop.types][0]} />
                </g>
            </svg>
        );
    }

    const useStopCode = stop[EStop.code] && stop[EStop.code].length <= 2 && useStopCodeAsIcon;

    return (
        <svg
            width="30"
            height="30"
            viewBox={`0 ${disablePadding ? 0 : -4} 30 30`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ cursor: "pointer", transform: `rotate(${stop[EStop.bearing] || 0}deg)` }}
        >
            <circle cx="15" cy="15" r="11" fill={color} />

            <g
                data-stop-icon
                fill="hsla(0, 0%, 100%, 0.8)"
                transform={`translate(6, 6) scale(0.75) rotate(${-stop[EStop.bearing] || 0} 12 12)`}
            >
                {useStopCode ? (
                    <text
                        x="12"
                        y="13.25"
                        dominantBaseline="middle"
                        textAnchor="middle"
                        fontSize="16"
                        fontWeight="bold"
                    >
                        {stop[EStop.code]}
                    </text>
                ) : (
                    <Icon type={stop[EStop.types][0]} />
                )}
            </g>

            {stop[EStop.bearing] !== null && (
                <g transform={`translate(15, 15) rotate(45) translate(-30, -30)`}>
                    <path d="m10 19 5-5 5 5z" fill={color} transform="rotate(-45 19.5 13)" />
                </g>
            )}
        </svg>
    );
};
