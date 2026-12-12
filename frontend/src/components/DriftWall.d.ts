import type { CSSProperties, ReactElement, ReactNode } from "react";

export interface DriftWallItem {
  id?: string;
  image?: string;
  title?: string;
  href?: string;
}

export interface DriftWallProps<T extends DriftWallItem = DriftWallItem> {
  items?: T[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  radius?: number;
  tilt?: number;
  turn?: number;
  roll?: number;
  perspective?: number;
  depth?: number;
  speed?: number;
  direction?: "up" | "down";
  variance?: number;
  parallax?: number;
  pauseOnHover?: boolean;
  lift?: number;
  fade?: number;
  dim?: number;
  grayscale?: boolean;
  overlayColor?: string;
  renderItem?: (item: T, active: boolean) => ReactNode;
  onSelect?: (item: T) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export default function DriftWall<T extends DriftWallItem = DriftWallItem>(
  props: DriftWallProps<T>,
): ReactElement;
