import { useMemo, useRef, useState } from "react";

// Retina screens fill 2-3x the pixels; 1.5 keeps edges sharp at a sane cost.
const MAX_DPR = 1.5;

/**
 * Pixel ratio for a <Canvas> that drops to 1 when drei's <PerformanceMonitor>
 * sees the frame rate fall and goes back up when it recovers.
 *
 * The state must live outside the Canvas: R3F re-applies the `dpr` prop on
 * every Canvas render, so calling `setDpr` from inside would be undone the
 * next time the parent re-renders (e.g. a color or size click).
 *
 * Usage: `<Canvas dpr={dpr}><PerformanceMonitor {...monitorProps} /></Canvas>`
 */
const useAdaptiveDpr = () => {
  const [maxDpr, setMaxDpr] = useState(MAX_DPR);
  const current = useRef(MAX_DPR);
  const drops = useRef(0);

  // Not drei's `flipflops`/`onFallback`: drei counts every incline as a flip,
  // even when already at the top, so a fast device would hit the fallback after
  // ~10s of smooth frames and get stuck at the low ratio. Count real drops
  // instead: a device that is slow at 1.5 but fast at 1 would otherwise resize
  // the canvas every few seconds, so after the second drop the ratio stays low.
  const monitorProps = useMemo(() => {
    const apply = (next: number) => {
      if (current.current === next) return;
      if (next < current.current) drops.current += 1;
      current.current = next;
      setMaxDpr(next);
    };
    return {
      onDecline: () => apply(1),
      onIncline: () => {
        if (drops.current < 2) apply(MAX_DPR);
      },
    };
  }, []);

  return { dpr: [1, maxDpr] as [number, number], monitorProps };
};

export default useAdaptiveDpr;
