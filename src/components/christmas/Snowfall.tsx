import { memo, useEffect, useRef } from "react";

type Flake = { x: number; y: number; radius: number; speed: number; drift: number; phase: number };

// one soft, slightly cool flake drawn once and stamped everywhere — hard pure-white discs look harsh on dark surfaces
const SPRITE_SIZE = 32;
const sprite = (() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SPRITE_SIZE;
    const context = canvas.getContext("2d")!;
    const half = SPRITE_SIZE / 2;
    const gradient = context.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, "rgba(240, 246, 255, 1)");
    gradient.addColorStop(0.45, "rgba(228, 238, 252, 0.75)");
    gradient.addColorStop(1, "rgba(220, 232, 250, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    return canvas;
})();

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

                const size = flake.radius * 2.6;
                context.globalAlpha = 0.3 + flake.radius / 9;
                context.drawImage(sprite, flake.x - size / 2, flake.y - size / 2, size, size);
            }

            if (!reduceMotion) frame = requestAnimationFrame(draw);
        };

        resize();
        frame = requestAnimationFrame(draw);

        const observer = new ResizeObserver(() => {
            resize();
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
