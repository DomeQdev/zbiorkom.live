import { CSSProperties, memo } from "react";

import "./christmas.css";

const BULB_COLORS = ["#ff4d4d", "#ffd23f", "#3ddc84", "#4fb3ff", "#ff7ad9"];

type Props = {
    bulbs: number;
    className?: string;
    style?: CSSProperties;
};

export default memo(({ bulbs, className = "", style }: Props) => {
    const wire = Array.from({ length: bulbs }, (_, i) => `Q${i * 40 + 20},22 ${i * 40 + 40},4`).join(" ");

    return (
        <div className={`xmas-lights ${className}`} style={style} aria-hidden>
            <svg viewBox={`0 0 ${bulbs * 40} 26`} preserveAspectRatio="none">
                <path d={`M0,4 ${wire}`} vectorEffect="non-scaling-stroke" />
            </svg>
            {Array.from({ length: bulbs }, (_, i) => (
                <i
                    key={i}
                    style={
                        {
                            left: `${((i + 0.5) / bulbs) * 100}%`,
                            "--bulb": BULB_COLORS[i % BULB_COLORS.length],
                            animationDelay: `${(i * 0.37) % 1.6}s`,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
});
