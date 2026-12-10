# Interactive 3D & WebGL (Spline & React Three Fiber)

Production patterns for integrating interactive 3D without wrecking LCP, battery life, or mobile frame rates.

## 1. Lazy Loading, Viewport Culling & Device Tiering
Never initialize a WebGL context or Spline runtime on initial SSR paint or off-screen:
- **Dynamic Import**: Load with `next/dynamic(..., { ssr: false })` or `React.lazy` behind a geometry-matched skeleton/poster.
- **Viewport Culling**: Observe the canvas container with `IntersectionObserver` — set `frameloop="demand"` or pause `requestAnimationFrame` when scrolled out of view.
- **Device Tiering & Reduced Motion**:
  - Check `prefers-reduced-motion: reduce`, `navigator.hardwareConcurrency <= 4`, or `navigator.connection?.saveData` → render a crisp static AVIF/WebP hero poster or lightweight Lottie animation instead of WebGL.
- **Pixel Ratio Cap**: Always cap DPR to prevent GPU meltdowns on 3x/4x mobile screens: `dpr={[1, 2]}` in R3F or `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`.

## 2. Spline Embed Pattern (With Error & Reduced-Motion Fallback)
```tsx
import dynamic from "next/dynamic";
import { useState } from "react";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => <div className="h-96 w-full animate-pulse rounded-2xl bg-subtle" />,
});

export function SafeSplineScene({ sceneUrl, posterUrl }: { sceneUrl: string; posterUrl: string }) {
  const [failed, setFailed] = useState(false);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (failed || reduced) {
    return <img src={posterUrl} alt="3D scene preview" className="h-96 w-full rounded-2xl object-cover" />;
  }
  return (
    <div className="relative h-96 w-full overflow-hidden rounded-2xl border border-subtle">
      <Spline scene={sceneUrl} onError={() => setFailed(true)} />
    </div>
  );
}
```

## 3. React Three Fiber (R3F) Production Pattern
```tsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Float, Environment } from "@react-three/drei";
import { Suspense } from "react";

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url); // Use Draco-compressed .glb (< 2MB)
  return <primitive object={scene} />;
}

export function Product3DViewer({ modelUrl, visible }: { modelUrl: string; visible: boolean }) {
  return (
    <div className="h-80 w-full rounded-2xl border border-subtle">
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ powerPreference: "high-performance", antialias: true }}
      >
        <ambientLight intensity={0.6} />
        <Environment preset="studio" />
        <Suspense fallback={null}>
          <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.4}>
            <Model url={modelUrl} />
          </Float>
          <OrbitControls enableZoom={false} enablePan={false} />
        </Suspense>
      </Canvas>
    </div>
  );
}
```

## 4. Asset & Memory Hygiene
- Compress meshes with **Draco / Meshopt** and textures with **KTX2 / WebP** (target total 3D payload < 2MB).
- Use `InstancedMesh` for repeated geometry (particles, grids) to keep draw calls < 50.
- Dispose geometries, materials, and textures on unmount (`useGLTF.clear(url)` when leaving routes permanently).
