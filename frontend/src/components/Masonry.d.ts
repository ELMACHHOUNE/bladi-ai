import type { CSSProperties, MouseEvent, ReactElement, ReactNode } from "react";

export interface MasonryItem {
  id?: string | number;
  img?: string;
  title?: string;
  description?: string;
  alt?: string;
  url?: string;
  width?: number;
  height?: number;
  span?: number;
}

export interface MasonryProps<T extends MasonryItem = MasonryItem> {
  items?: T[];
  columns?: number | "auto";
  columnWidth?: number;
  gap?: number;
  radius?: number;
  animateFrom?: "bottom" | "top" | "left" | "right" | "center" | "random" | "none";
  stagger?: number;
  duration?: number;
  bounce?: number;
  blurToFocus?: boolean;
  revealOnScroll?: boolean;
  hoverEffect?: "zoom" | "lift" | "tilt" | "none";
  focusOnHover?: boolean;
  captions?: "hover" | "always" | "none";
  parallax?: number;
  lightbox?: boolean;
  draggable?: boolean;
  onItemClick?: (item: T, index: number, event: MouseEvent<HTMLElement>) => void;
  onReorder?: (items: T[]) => void;
  renderItem?: (item: T, index: number) => ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export default function Masonry<T extends MasonryItem = MasonryItem>(
  props: MasonryProps<T>,
): ReactElement;
