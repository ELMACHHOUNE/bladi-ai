import { useAnimations, useGLTF, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { CharacterState } from "@/types";

const SKIN = "#b9794f";
const SKIN_DARK = "#9e6440";
const DJELLABA = "#efe6d3";
const DJELLABA_SHADE = "#d9cdb4";
const GOLD = "#c3a24d";
const FEZ_RED = "#a03028";
const DARK = "#2b211b";

const DESKTOP_POSITION: [number, number, number] = [3, 0, -4.4];
const NARROW_POSITION: [number, number, number] = [0, 0, -4.8];
const GUIDE_FACING = 0.64;
const GUIDE_HEIGHT = 1.78;

function isTalking(state: CharacterState) {
  return state === "talking" || state === "greeting";
}

function useBlink() {
  const blinkRef = useRef(1);
  const nextBlink = useRef(2.4);

  useFrame((_, delta) => {
    nextBlink.current -= delta;
    if (nextBlink.current <= 0) {
      blinkRef.current = 0.08;
      nextBlink.current = 2.5 + Math.random() * 3.5;
    }
    blinkRef.current = THREE.MathUtils.damp(blinkRef.current, 1, 14, delta);
  });

  return blinkRef;
}

function SoftShadow({ radius = 0.7, opacity = 0.5 }) {
  const texture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2,
      );
      gradient.addColorStop(0, "rgba(0,0,0,0.85)");
      gradient.addColorStop(0.55, "rgba(0,0,0,0.35)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, size, size);
    }
    const canvasTexture = new THREE.CanvasTexture(canvas);
    canvasTexture.colorSpace = THREE.SRGBColorSpace;
    return canvasTexture;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <planeGeometry args={[radius * 2.4, radius * 2.4]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

function ProceduralGuide({ state }: { state: CharacterState }) {
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const leftEye = useRef<THREE.Mesh>(null);
  const rightEye = useRef<THREE.Mesh>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const hood = useRef<THREE.Mesh>(null);

  const blink = useBlink();
  const clock = useRef(0);

  useFrame((_, delta) => {
    clock.current += delta;
    const time = clock.current;

    const isListening = state === "listening";
    const isThinking = state === "thinking";
    const isSpeaking = isTalking(state);

    const breathe = Math.sin(time * 1.4) * 0.012;
    if (torso.current) {
      torso.current.scale.y = 1 + breathe;
      torso.current.rotation.z = THREE.MathUtils.damp(
        torso.current.rotation.z,
        Math.sin(time * 0.6) * 0.02,
        4,
        delta,
      );
    }

    if (head.current) {
      const targetX = isListening
        ? -0.06 + Math.sin(time * 1.2) * 0.02
        : isThinking
          ? -0.12
          : isSpeaking
            ? Math.sin(time * 3.2) * 0.05
            : Math.sin(time * 0.5) * 0.03;
      const targetY = isListening
        ? Math.sin(time * 0.8) * 0.05
        : isThinking
          ? 0.22
          : isSpeaking
            ? Math.sin(time * 2.1) * 0.06
            : Math.sin(time * 0.35) * 0.08;
      const targetZ = isListening ? 0.06 : isThinking ? -0.05 : 0;
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, targetX, 5, delta);
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, targetY, 5, delta);
      head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, targetZ, 5, delta);
      head.current.position.y = THREE.MathUtils.damp(
        head.current.position.y,
        Math.sin(time * 1.4) * 0.006,
        4,
        delta,
      );
    }

    if (hood.current) {
      hood.current.rotation.x = THREE.MathUtils.damp(
        hood.current.rotation.x,
        isListening ? -0.08 : 0,
        4,
        delta,
      );
    }

    if (leftEye.current && rightEye.current) {
      leftEye.current.scale.y = blink.current;
      rightEye.current.scale.y = blink.current;
    }

    if (mouth.current) {
      const targetScale = isSpeaking
        ? 0.55 + Math.abs(Math.sin(time * 11)) * 0.85 + Math.sin(time * 23) * 0.15
        : 0.45;
      mouth.current.scale.y = THREE.MathUtils.damp(mouth.current.scale.y, targetScale, 18, delta);
      mouth.current.scale.x = THREE.MathUtils.damp(
        mouth.current.scale.x,
        isSpeaking ? 0.9 + Math.abs(Math.sin(time * 8)) * 0.3 : 0.9,
        12,
        delta,
      );
    }

    if (rightArm.current) {
      const targetX = isSpeaking ? -0.5 + Math.sin(time * 2.4) * 0.12 : isListening ? -0.25 : 0;
      const targetZ = isSpeaking ? -0.35 : isListening ? -0.12 : -0.04;
      rightArm.current.rotation.x = THREE.MathUtils.damp(
        rightArm.current.rotation.x,
        targetX,
        4,
        delta,
      );
      rightArm.current.rotation.z = THREE.MathUtils.damp(
        rightArm.current.rotation.z,
        targetZ,
        4,
        delta,
      );
    }
    if (leftArm.current) {
      const targetX = isSpeaking ? -0.2 : isListening ? -0.2 : 0;
      leftArm.current.rotation.x = THREE.MathUtils.damp(
        leftArm.current.rotation.x,
        targetX,
        4,
        delta,
      );
    }
  });

  const isListening = state === "listening";
  const isSpeaking = isTalking(state);

  return (
    <group scale={1.08}>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.36, 1.34, 20, 1, true]} />
        <meshStandardMaterial color={DJELLABA} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.358, 0.36, 0.035, 20, 1, true]} />
        <meshStandardMaterial
          color={GOLD}
          roughness={0.55}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 1.38, 0.135]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.075, 0.16, 12, 1, true]} />
        <meshStandardMaterial
          color={GOLD}
          roughness={0.55}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.262, 0.268, 0.09, 20, 1, true]} />
        <meshStandardMaterial color={DARK} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.12, 0.78, 0.21]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.07, 0.22, 0.015]} />
        <meshStandardMaterial color={DARK} roughness={0.8} />
      </mesh>

      <group ref={torso} position={[0, 1.1, 0]}>
        <mesh position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.23, 20, 14]} />
          <meshStandardMaterial color={DJELLABA} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.1, 0.09]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <meshStandardMaterial color={DJELLABA_SHADE} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.052, 0.06, 0.1, 10]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.7} />
        </mesh>

        <group ref={head} position={[0, 0.5, 0]}>
          <mesh>
            <sphereGeometry args={[0.115, 24, 20]} />
            <meshStandardMaterial color={SKIN} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.045, 0.035]} scale={[0.92, 0.72, 0.86]}>
            <sphereGeometry args={[0.105, 20, 14]} />
            <meshStandardMaterial color={SKIN_DARK} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.01, 0.112]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.018, 0.05, 8]} />
            <meshStandardMaterial color={SKIN} roughness={0.6} />
          </mesh>
          <mesh ref={leftEye} position={[-0.042, 0.018, 0.1]}>
            <sphereGeometry args={[0.0135, 10, 8]} />
            <meshStandardMaterial color={DARK} roughness={0.3} />
          </mesh>
          <mesh ref={rightEye} position={[0.042, 0.018, 0.1]}>
            <sphereGeometry args={[0.0135, 10, 8]} />
            <meshStandardMaterial color={DARK} roughness={0.3} />
          </mesh>
          <mesh position={[-0.042, 0.048, 0.104]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.04, 0.008, 0.012]} />
            <meshStandardMaterial color={DARK} roughness={0.8} />
          </mesh>
          <mesh position={[0.042, 0.048, 0.104]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.04, 0.008, 0.012]} />
            <meshStandardMaterial color={DARK} roughness={0.8} />
          </mesh>
          <mesh ref={mouth} position={[0, -0.055, 0.104]}>
            <sphereGeometry args={[0.022, 12, 8]} />
            <meshStandardMaterial color="#6e3527" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.075, 0.07, 0.055, 18]} />
            <meshStandardMaterial color={FEZ_RED} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.135, 0]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color={DARK} roughness={0.8} />
          </mesh>
          <mesh ref={hood} position={[0, 0.02, -0.055]} rotation={[0.25, 0, 0]}>
            <sphereGeometry args={[0.128, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={DJELLABA} roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      <group ref={leftArm} position={[-0.2, 1.32, 0]} rotation={[0, 0, 0.16]}>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.055, 0.085, 0.46, 12, 1, true]} />
          <meshStandardMaterial color={DJELLABA} roughness={0.92} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <sphereGeometry args={[0.045, 12, 10]} />
          <meshStandardMaterial color={SKIN} roughness={0.65} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.2, 1.32, 0]} rotation={[0, 0, -0.16]}>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.055, 0.085, 0.46, 12, 1, true]} />
          <meshStandardMaterial color={DJELLABA} roughness={0.92} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <sphereGeometry args={[0.045, 12, 10]} />
          <meshStandardMaterial color={SKIN} roughness={0.65} />
        </mesh>
      </group>

      <mesh position={[-0.09, 0.035, 0.17]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.09, 0.06, 0.16]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.75} />
      </mesh>
      <mesh position={[0.09, 0.035, 0.17]} rotation={[0, -0.2, 0]}>
        <boxGeometry args={[0.09, 0.06, 0.16]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.75} />
      </mesh>

      {isListening ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.5, 0.56, 48]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      {isSpeaking ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.5, 0.56, 48]} />
          <meshBasicMaterial color="#7bb58a" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
}

function localBounds(object: THREE.Object3D) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object);
  const parent = object.parent;
  if (parent) {
    parent.updateWorldMatrix(true, false);
    box.applyMatrix4(parent.matrixWorld.clone().invert());
  }
  return box;
}

function GltfGuide({ url, state }: { url: string; state: CharacterState }) {
  const { scene, animations } = useGLTF(url);
  const group = useRef<THREE.Group>(null);
  const { actions, mixer } = useAnimations(animations, group);
  const currentAction = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    scene.scale.setScalar(1);
    scene.position.set(0, 0, 0);

    const box = localBounds(scene);
    const size = box.getSize(new THREE.Vector3());
    if (!Number.isFinite(size.y) || size.y <= 0) return;

    scene.scale.setScalar(GUIDE_HEIGHT / size.y);
    const scaled = localBounds(scene);
    scene.position.set(
      -(scaled.min.x + scaled.max.x) / 2,
      -scaled.min.y,
      -(scaled.min.z + scaled.max.z) / 2,
    );
  }, [scene]);

  useEffect(() => {
    const names = Object.keys(actions);
    if (names.length === 0) return;

    const lowered = new Map(names.map((name) => [name.toLowerCase(), name]));
    const pick = (...candidates: string[]) => {
      for (const candidate of candidates) {
        const match = lowered.get(candidate);
        if (match) return match;
      }
      return null;
    };

    const clipName = isTalking(state)
      ? (pick("talk", "wave", "working", "idle") ?? names[0] ?? null)
      : (pick("idle", "breathing", "working") ?? names[0] ?? null);

    const action = clipName ? actions[clipName] : null;
    if (!action || action === currentAction.current) return;

    action.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(0.3).play();
    currentAction.current?.fadeOut(0.3);
    currentAction.current = action;
  }, [actions, state]);

  useEffect(() => {
    return () => {
      mixer.stopAllAction();
    };
  }, [mixer]);

  return (
    <group ref={group} rotation={[0, GUIDE_FACING, 0]}>
      <primitive object={scene} />
    </group>
  );
}

class ModelErrorBoundary extends Component<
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

function useArchGeometry(width: number, height: number) {
  const geometry = useMemo(() => {
    const half = width / 2;
    const shoulder = height * 0.68;
    const shape = new THREE.Shape();
    shape.moveTo(-half, 0);
    shape.lineTo(half, 0);
    shape.lineTo(half, shoulder);
    shape.quadraticCurveTo(half, height * 0.9, 0, height);
    shape.quadraticCurveTo(-half, height * 0.9, -half, shoulder);
    shape.closePath();

    const result = new THREE.ShapeGeometry(shape, 24);
    result.computeBoundingBox();
    const bounds = result.boundingBox;
    if (bounds) {
      const positions = result.attributes.position;
      const uvs = result.attributes.uv;
      const spanX = bounds.max.x - bounds.min.x;
      const spanY = bounds.max.y - bounds.min.y;
      for (let index = 0; index < positions.count; index += 1) {
        uvs.setXY(
          index,
          (positions.getX(index) - bounds.min.x) / spanX,
          (positions.getY(index) - bounds.min.y) / spanY,
        );
      }
      uvs.needsUpdate = true;
    }
    return result;
  }, [height, width]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function GuidePortrait({ url, state }: { url: string; state: CharacterState }) {
  const source = useTexture(url);
  const texture = useMemo(() => {
    const clone = source.clone();
    clone.colorSpace = THREE.SRGBColorSpace;
    clone.needsUpdate = true;
    return clone;
  }, [source]);

  useEffect(() => () => texture.dispose(), [texture]);

  const width = 1.16;
  const height = 1.72;
  const portraitGeometry = useArchGeometry(width, height);
  const frameGeometry = useArchGeometry(width + 0.16, height + 0.14);
  const group = useRef<THREE.Group>(null);

  useFrame((frame, delta) => {
    if (!group.current) return;
    const time = frame.clock.elapsedTime;
    const speaking = isTalking(state);
    const listening = state === "listening";
    const thinking = state === "thinking";

    const bob = Math.sin(time * 1.4) * 0.012 + (speaking ? Math.sin(time * 3.1) * 0.006 : 0);
    const tilt = speaking
      ? Math.sin(time * 2.4) * 0.022
      : listening
        ? -0.018
        : Math.sin(time * 0.6) * 0.01;
    const lean = thinking ? 0.04 : 0;

    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, bob, 4, delta);
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, tilt, 4, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, lean, 4, delta);
  });

  const listening = state === "listening";
  const speaking = isTalking(state);

  return (
    <group ref={group}>
      <mesh geometry={frameGeometry} position={[0, 0, -0.02]}>
        <meshStandardMaterial
          color="#241a12"
          roughness={0.5}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={portraitGeometry} position={[0, 0.04, 0]}>
        <meshStandardMaterial
          map={texture}
          roughness={0.82}
          metalness={0.04}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {listening ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.74, 0.82, 48]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      {speaking ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.74, 0.82, 48]} />
          <meshBasicMaterial color="#7bb58a" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
}

function ModelGuide({ state, modelUrl }: { state: CharacterState; modelUrl: string }) {
  return (
    <ModelErrorBoundary fallback={<ProceduralGuide state={state} />}>
      <Suspense fallback={<ProceduralGuide state={state} />}>
        <GltfGuide url={modelUrl} state={state} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

export interface GuideAvatarProps {
  state: CharacterState;
  modelUrl: string;
  portraitUrl?: string | null;
}

export function GuideAvatar({ state, modelUrl, portraitUrl }: GuideAvatarProps) {
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));
  const position: [number, number, number] =
    aspect >= 1.3
      ? [Math.min(DESKTOP_POSITION[0], 2.856 * aspect - 0.86), DESKTOP_POSITION[1], DESKTOP_POSITION[2]]
      : NARROW_POSITION;

  return (
    <group position={position}>
      <SoftShadow />
      {portraitUrl ? (
        <ModelErrorBoundary fallback={<ModelGuide state={state} modelUrl={modelUrl} />}>
          <Suspense fallback={<ProceduralGuide state={state} />}>
            <GuidePortrait url={portraitUrl} state={state} />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        <ModelGuide state={state} modelUrl={modelUrl} />
      )}
      <pointLight position={[1.2, 2.4, 1.6]} intensity={3} color="#ffd9a0" distance={7} decay={2} />
      <pointLight
        position={[-1.4, 1.2, -0.6]}
        intensity={0.9}
        color="#7fb2a5"
        distance={5}
        decay={2}
      />
    </group>
  );
}
