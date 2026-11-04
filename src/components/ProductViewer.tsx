import useMacbookStore from "../store";
import clsx from "clsx";
import { Canvas } from "@react-three/fiber";
import StudioLight from "./three/StudioLight";
import ModelSwitcher from "./three/ModelSwitcher";
import { useMediaQuery } from "react-responsive";
import { useRef } from "react";
import useInView from "../hooks/useInView";
import useAdaptiveDpr from "../hooks/useAdaptiveDpr";
import { PerformanceMonitor } from "@react-three/drei";

const ProductViewer = () => {
  const color = useMacbookStore((s) => s.color);
  const scale = useMacbookStore((s) => s.scale);
  const setColor = useMacbookStore((s) => s.setColor);
  const setScale = useMacbookStore((s) => s.setScale);
  const isMobile = useMediaQuery({ query: "(max-width: 1024px)" });
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef);
  const { dpr, monitorProps } = useAdaptiveDpr();
  return (
    <section id="product-viewer" ref={sectionRef}>
      <h2>Take a closer look.</h2>
      <div className="controls">
        <p className="info">
          MacbookPro | Available in 14" & 16" in Silver / Space Black color.
        </p>
        <div className="flex-center gap-5 mt-5">
          <div className="color-control">
            <div
              onClick={() => setColor("#adb5bd")}
              className={clsx(`bg-neutral-300`, color === "#adb5db")}
            />
            <div
              onClick={() => setColor("#2e2c2e")}
              className={clsx(`bg-neutral-900`, color === "#2e2c2e")}
            />
          </div>
          <div className="size-control">
            <div
              onClick={() => setScale(0.06)}
              className={clsx(
                scale === 0.06
                  ? "bg-white text-black"
                  : "bg-transparent text-white"
              )}
            >
              <p>14"</p>
            </div>
            <div
              onClick={() => setScale(0.08)}
              className={clsx(
                scale === 0.08
                  ? "bg-white text-black"
                  : "bg-transparent text-white"
              )}
            >
              <p>16"</p>
            </div>
          </div>
        </div>
      </div>
      <Canvas
        id="canvas"
        // Capped pixel ratio that drops on slow devices; no rendering offscreen.
        dpr={dpr}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 2, 5], fov: 50, near: 0.1, far: 100 }}
      >
        <PerformanceMonitor {...monitorProps} />
        {/* x, y, z */}

        {/* <Box
          position={[0, 0, 0]}
          scale={10 * scale}
          material-color={color}
        ></Box> */}

        <StudioLight />

        {/* <MacbookModel14 scale={0.06} position={[0, 0, 0]} /> */}

        {/* <OrbitControls enableZoom={false} /> */}

        <ModelSwitcher
          scale={isMobile ? scale - 0.03 : scale}
          isMobile={isMobile}
        />
      </Canvas>
    </section>
  );
};

export default ProductViewer;
