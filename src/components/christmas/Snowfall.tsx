import { memo, useEffect, useRef } from "react";

type Flake = { x: number; y: number; radius: number; speed: number; drift: number; phase: number };

export default memo(({ density = 1 }: { density?: number }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current!;
        const context = canvas.getContext("2d")!;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let flakes: Flake[] = [];
        let frame = 0;

        const resize = () => {
            const ratio = window.devicePixelRatio || 1;
            canvas.width = canvas.clientWidth * ratio;
            canvas.height = canvas.clientHeight * ratio;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);

            const count = Math.round(((canvas.clientWidth * canvas.clientHeight) / 9000) * density);
            flakes = Array.from({ length: count }, () => ({
                x: Math.random() * canvas.clientWidth,
                y: Math.random() * canvas.clientHeight,
                radius: 0.8 + Math.random() ** 2 * 2.8,
                speed: 0.25 + Math.random() * 0.8,
                drift: 0.3 + Math.random() * 0.9,
                phase: Math.random() * Math.PI * 2,
            }));
        };

        const draw = (time: number) => {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            context.clearRect(0, 0, width, height);

            for (const flake of flakes) {
                if (!reduceMotion) {
                    flake.y += flake.speed * (1 + flake.radius / 3);
                    flake.x += Math.sin(time / 1400 + flake.phase) * flake.drift * 0.4;
                    if (flake.y > height + 4) {
                        flake.y = -4;
                        flake.x = Math.random() * width;
                    }
                }

                context.globalAlpha = 0.35 + flake.radius / 5;
                context.beginPath();
                context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
                context.fill();
            }

            if (!reduceMotion) frame = requestAnimationFrame(draw);
        };

        context.fillStyle = "#ffffff";
        resize();
        frame = requestAnimationFrame(draw);

        const observer = new ResizeObserver(() => {
            resize();
            context.fillStyle = "#ffffff";
            if (reduceMotion) draw(0);
        });
        observer.observe(canvas);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [density]);

    return <canvas ref={canvasRef} className="xmas-snowfall" aria-hidden />;
});
