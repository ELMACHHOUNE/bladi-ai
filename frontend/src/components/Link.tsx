import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";

import { navigate } from "@/lib/navigation";

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
}

function isInternalPath(to: string) {
  return to.startsWith("/") && !to.startsWith("//");
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, onClick, target, download, ...props },
  ref,
) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if ((target && target !== "_self") || download !== undefined) return;
    if (!isInternalPath(to)) return;
    event.preventDefault();
    navigate(to);
  }

  return (
    <a ref={ref} href={to} target={target} download={download} onClick={handleClick} {...props} />
  );
});
