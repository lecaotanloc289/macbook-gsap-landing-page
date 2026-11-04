import { useThree, type RootState } from "@react-three/fiber";
import { useEffect } from "react";

// `three` has no type declarations in this repo, so borrow them from R3F.
type Texture = Parameters<RootState["gl"]["initTexture"]>[0];
type Object3D = Parameters<Parameters<RootState["scene"]["traverse"]>[0]>[0];
type WithMaterial = Object3D & { material?: object | object[] };

const isUploadableTexture = (value: unknown): value is Texture =>
  // Video textures may have no frame yet; they upload per frame anyway.
  !!(value as Texture | null)?.isTexture &&
  !(value as { isVideoTexture?: boolean }).isVideoTexture;

/**
 * Compiles every shader and uploads every texture of the canvas's scene as
 * soon as its models mount.
 *
 * Canvases run with frameloop="never" while offscreen, so without this the
 * first visible frame compiles all shaders synchronously and freezes the
 * scroll (measured 100-170ms with a warm shader cache, ~1.6s on a first visit).
 * Uploading textures here too takes the first visible frame from ~30ms to ~10ms.
 *
 * With KHR_parallel_shader_compile (Chrome, Edge, Firefox) `compileAsync`
 * compiles in the background. Without it, linking still blocks, but at model
 * mount while the section is offscreen instead of mid-scroll.
 *
 * Render it inside the same Suspense boundary as the models it should warm up.
 * Known limit: three keeps polling program status after this unmounts, so
 * unmounting the Canvas mid-compile would throw inside that poll. The canvases
 * here only unmount with the page.
 */
const ShaderWarmup = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    let cancelled = false;

    gl.compileAsync(scene, camera)
      .then(() => {
        if (cancelled) return;
        scene.traverse((object) => {
          const { material } = object as WithMaterial;
          if (!material) return;
          for (const m of Array.isArray(material) ? material : [material]) {
            for (const value of Object.values(m)) {
              if (isUploadableTexture(value)) gl.initTexture(value);
            }
          }
        });
      })
      // Warmup is an optimisation only; the first frame compiles anything left.
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera]);

  return null;
};

export default ShaderWarmup;
