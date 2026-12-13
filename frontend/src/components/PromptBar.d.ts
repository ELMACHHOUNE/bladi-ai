import type { ReactElement } from "react";

interface PromptBarProps {
  placeholder: string;
  labels: { input: string; menu: string; stop: string; send: string };
  sources: { key: string; name: string; prompt: string; icon: ReactElement }[];
  commands: { key: string; name: string; prompt: string }[];
  models: { key: string; name: string; tag: string }[];
  efforts: string[];
  voice?: { label: string; status: string; listening: boolean; toggle: () => void };
  busy: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  width?: number;
  maxRows?: number;
  background?: string;
  menuBackground?: string;
  color?: string;
  className?: string;
}

export default function PromptBar(props: PromptBarProps): ReactElement;
