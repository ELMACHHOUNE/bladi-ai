import { Html, useTexture } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";

interface PanoramaProps {
  src: string;
  errorText: string;
  radius?: number;
}

function PanoramaError({ text }: { text: string }) {
  return (
    <Html center distanceFactor={6}>
      <div className="max-w-xs rounded-2xl border border-amber-200/30 bg-black/80 px-4 py-3 text-center font-sans text-sm leading-relaxed text-amber-50 backdrop-blur">
        {text}
      </div>
    </Html>
  );
}

class TextureErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function PanoramaSphere({ src, radius = 40 }: Omit<PanoramaProps, "errorText">) {
  const source = useTexture(src);

  const texture = useMemo(() => {
    const clone = source.clone();
    clone.colorSpace = THREE.SRGBColorSpace;
    clone.mapping = THREE.EquirectangularReflectionMapping;
    clone.needsUpdate = true;
    return clone;
  }, [source]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh scale={[-1, 1, 1]} frustumCulled={false}>
      <sphereGeometry args={[radius, 64, 40]} />
      <meshBasicMaterial side={THREE.BackSide} map={texture} toneMapped={false} />
    </mesh>
  );
}

/**
 * Renders an equirectangular image on the inside of a large sphere.
 *
 * `BackSide` makes the texture visible from within the sphere and the mirrored
 * scale compensates for images authored to be viewed from the outside.
 */
export function Panorama({ src, errorText, radius = 40 }: PanoramaProps) {
  return (
    <TextureErrorBoundary fallback={<PanoramaError text={errorText} />}>
      <Suspense fallback={null}>
        <PanoramaSphere src={src} radius={radius} />
      </Suspense>
    </TextureErrorBoundary>
  );
}
