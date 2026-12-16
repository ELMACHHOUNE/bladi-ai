import { RoundedBox } from "@react-three/drei";
import { useHover } from "@react-three/xr";
import { useRef } from "react";
import type * as THREE from "three";

import type { VoiceGender } from "@/types";

import { TextPlane } from "./TextureText";
import { useTextTexture } from "./useTextTexture";

const GOLD = "#e8b04b";
const PARCHMENT = "#f5eddd";
const PANEL = "#10211b";
const PANEL_HOVER = "#234a3c";

interface PanelButtonProps {
  label: string;
  y: number;
  x?: number;
  rtl: boolean;
  width?: number;
  onSelect: () => void;
}

function PanelButton({ label, y, x = 0, rtl, width = 0.76, onSelect }: PanelButtonProps) {
  const ref = useRef<THREE.Group>(null);
  const hovered = useHover(ref);
  const texture = useTextTexture({
    text: label,
    rtl,
    color: PARCHMENT,
    fontSize: 30,
    width: 640,
    maxLines: 2,
    align: "center",
    padding: 16,
  });
  const planeWidth = Math.min(width * 0.92, 0.075 * texture.aspect);

  return (
    <group ref={ref} position={[x, y, 0.02]} onClick={onSelect}>
      <RoundedBox args={[width, 0.1, 0.02]} radius={0.02} smoothness={3}>
        <meshStandardMaterial
          color={hovered ? PANEL_HOVER : PANEL}
          roughness={0.5}
          metalness={0.15}
          emissive={hovered ? "#2a5a44" : "#000000"}
          emissiveIntensity={0.7}
        />
      </RoundedBox>
      <TextPlane texture={texture} width={planeWidth} position={[0, 0, 0.014]} />
    </group>
  );
}

interface VRPanelProps {
  guideName: string;
  cityName: string;
  hint: string;
  suggestions: string[];
  lastResponse: string;
  rtl: boolean;
  muted: boolean;
  muteLabel: string;
  unmuteLabel: string;
  stopVoiceLabel: string;
  continueVoiceLabel: string;
  exitLabel: string;
  newChatLabel: string;
  voiceGender: VoiceGender;
  voiceLabel: string;
  voiceMaleLabel: string;
  voiceFemaleLabel: string;
  languageLabel: string;
  languageName: string;
  onNewChat: () => void;
  onAsk: (question: string) => void;
  onToggleMute: () => void;
  onToggleVoice: () => void;
  onToggleLanguage: () => void;
  onStopVoice: () => void;
  onContinueVoice: () => void;
  onExit: () => void;
}

function ResponseBoard({
  text,
  rtl,
  position,
  rotation,
}: {
  text: string;
  rtl: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const texture = useTextTexture({
    text,
    rtl,
    color: PARCHMENT,
    fontSize: 30,
    width: 768,
    maxLines: 12,
    align: rtl ? "right" : "left",
    padding: 28,
  });
  const width = 0.9;
  const height = Math.min(width / texture.aspect, 0.86);
  const textWidth = Math.min(width, height * texture.aspect);

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[width + 0.08, height + 0.08, 0.016]} radius={0.035} smoothness={3}>
        <meshPhysicalMaterial
          color="#0b1611"
          roughness={0.3}
          metalness={0.1}
          transparent
          opacity={0.62}
        />
      </RoundedBox>
      <TextPlane texture={texture} width={textWidth} position={[0, 0, 0.012]} />
    </group>
  );
}

/**
 * Essential controls rendered inside the 3D scene, so they stay visible and
 * usable through a headset where HTML overlays are not shown. Labels are
 * canvas textures so Arabic shaping stays correct.
 */
export function VRPanel({
  guideName,
  cityName,
  hint,
  suggestions,
  lastResponse,
  rtl,
  muted,
  muteLabel,
  unmuteLabel,
  stopVoiceLabel,
  continueVoiceLabel,
  exitLabel,
  newChatLabel,
  voiceGender,
  voiceLabel,
  voiceMaleLabel,
  voiceFemaleLabel,
  languageLabel,
  languageName,
  onNewChat,
  onAsk,
  onToggleMute,
  onToggleVoice,
  onToggleLanguage,
  onStopVoice,
  onContinueVoice,
  onExit,
}: VRPanelProps) {
  const titleTexture = useTextTexture({
    text: `${guideName} · ${cityName}`,
    rtl,
    color: GOLD,
    fontSize: 34,
    width: 640,
    maxLines: 2,
    align: "center",
    padding: 16,
  });
  const hintTexture = useTextTexture({
    text: hint,
    rtl,
    color: "#c7bba5",
    fontSize: 24,
    width: 640,
    maxLines: 3,
    align: "center",
    padding: 12,
  });

  const questions = suggestions.slice(0, 3);

  return (
    <>
      <group position={[-1.02, 1.12, -1.88]} rotation={[0, 0.45, 0]}>
        <RoundedBox args={[0.9, 1.62, 0.02]} radius={0.03} smoothness={3} position={[0, -0.08, 0]}>
          <meshPhysicalMaterial
            color="#0d1712"
            roughness={0.25}
            metalness={0.1}
            transparent
            opacity={0.55}
          />
        </RoundedBox>

        <TextPlane texture={titleTexture} width={0.76} position={[0, 0.62, 0.015]} />
        <TextPlane texture={hintTexture} width={0.74} position={[0, 0.49, 0.015]} />

        {questions.map((question, index) => (
          <PanelButton
            key={question}
            label={question}
            y={0.34 - index * 0.12}
            rtl={rtl}
            onSelect={() => onAsk(question)}
          />
        ))}

        <PanelButton
          label={stopVoiceLabel}
          x={-0.21}
          y={-0.04}
          width={0.4}
          rtl={rtl}
          onSelect={onStopVoice}
        />
        <PanelButton
          label={continueVoiceLabel}
          x={0.21}
          y={-0.04}
          width={0.4}
          rtl={rtl}
          onSelect={onContinueVoice}
        />

        <PanelButton
          label={muted ? unmuteLabel : muteLabel}
          y={-0.17}
          rtl={rtl}
          onSelect={onToggleMute}
        />
        <PanelButton
          label={`${voiceLabel}: ${voiceGender === "male" ? voiceMaleLabel : voiceFemaleLabel}`}
          y={-0.29}
          rtl={rtl}
          onSelect={onToggleVoice}
        />
        <PanelButton label={newChatLabel} y={-0.41} rtl={rtl} onSelect={onNewChat} />
        <PanelButton label={exitLabel} y={-0.53} rtl={rtl} onSelect={onExit} />
        <PanelButton
          label={`${languageLabel}: ${languageName}`}
          y={-0.65}
          rtl={rtl}
          onSelect={onToggleLanguage}
        />
      </group>

      {lastResponse ? (
        <ResponseBoard
          text={lastResponse}
          rtl={rtl}
          position={[0.98, 1.2, -1.78]}
          rotation={[0, -0.35, 0]}
        />
      ) : null}
    </>
  );
}
