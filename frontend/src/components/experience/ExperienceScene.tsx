import { XROrigin, useXR } from "@react-three/xr";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";

import type { CharacterState, VoiceGender } from "@/types";

import { GuideAvatar } from "./GuideAvatar";
import { Panorama } from "./Panorama";
import { VRPanel } from "./VRPanel";

const MAX_PITCH = Math.PI / 2 - 0.08;
const LOOK_SPEED = 0.0042;

function LookControls() {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const session = useXR((state) => state.session);

  const yaw = useRef(0);
  const pitch = useRef(0);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const element = gl.domElement;

    const onPointerDown = (event: PointerEvent) => {
      if (session) return;
      dragging.current = true;
      last.current = { x: event.clientX, y: event.clientY };
      element.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging.current || session) return;
      const dx = event.clientX - last.current.x;
      const dy = event.clientY - last.current.y;
      last.current = { x: event.clientX, y: event.clientY };
      yaw.current -= dx * LOOK_SPEED;
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * LOOK_SPEED, -MAX_PITCH, MAX_PITCH);
    };

    const onPointerUp = (event: PointerEvent) => {
      dragging.current = false;
      element.releasePointerCapture?.(event.pointerId);
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", onPointerUp);
    element.addEventListener("pointercancel", onPointerUp);
    element.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", onPointerUp);
      element.removeEventListener("pointercancel", onPointerUp);
      element.removeEventListener("wheel", onWheel);
    };
  }, [gl, session]);

  useFrame(() => {
    if (session) return;
    camera.rotation.set(pitch.current, yaw.current, 0, "YXZ");
  });

  return null;
}

interface ExperienceSceneProps {
  panoramaSrc: string;
  panoramaError: string;
  modelUrl: string;
  guidePortrait: string | null;
  avatarState: CharacterState;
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

export function ExperienceScene({
  panoramaSrc,
  panoramaError,
  modelUrl,
  guidePortrait,
  avatarState,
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
}: ExperienceSceneProps) {
  const inVR = useXR((state) => state.session != null);

  return (
    <>
      <color attach="background" args={["#0d0b09"]} />
      <ambientLight intensity={1.1} />
      <hemisphereLight args={["#ffe4bd", "#131b18", 0.9]} />
      <directionalLight position={[3, 5, 2]} intensity={1.6} color="#ffd9a0" />

      <XROrigin position={[0, 0, 0]} />

      <Suspense fallback={null}>
        <Panorama src={panoramaSrc} errorText={panoramaError} />
        <GuideAvatar state={avatarState} modelUrl={modelUrl} portraitUrl={guidePortrait} />
      </Suspense>

      <LookControls />

      {inVR ? (
        <VRPanel
          guideName={guideName}
          cityName={cityName}
          hint={hint}
          suggestions={suggestions}
          lastResponse={lastResponse}
          rtl={rtl}
          muted={muted}
          muteLabel={muteLabel}
          unmuteLabel={unmuteLabel}
          stopVoiceLabel={stopVoiceLabel}
          continueVoiceLabel={continueVoiceLabel}
          exitLabel={exitLabel}
          newChatLabel={newChatLabel}
          voiceGender={voiceGender}
          voiceLabel={voiceLabel}
          voiceMaleLabel={voiceMaleLabel}
          voiceFemaleLabel={voiceFemaleLabel}
          languageLabel={languageLabel}
          languageName={languageName}
          onNewChat={onNewChat}
          onAsk={onAsk}
          onToggleMute={onToggleMute}
          onToggleVoice={onToggleVoice}
          onToggleLanguage={onToggleLanguage}
          onStopVoice={onStopVoice}
          onContinueVoice={onContinueVoice}
          onExit={onExit}
        />
      ) : null}
    </>
  );
}
