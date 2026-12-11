import type { TextTexture } from "./useTextTexture";

interface TextPlaneProps {
  texture: TextTexture;
  width: number;
  position?: [number, number, number];
  opacity?: number;
}

export function TextPlane({ texture, width, position = [0, 0, 0], opacity = 1 }: TextPlaneProps) {
  const height = width / texture.aspect;

  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={texture.texture}
        transparent
        opacity={opacity}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  );
}
