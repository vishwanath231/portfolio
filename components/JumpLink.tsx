"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * A link to a place on a page, such as "/#work". It goes through Next.js: the
 * router ignores the history entry a plain "#" link leaves, so going back to it
 * later would change the address and not the page. Keyboard focus moves along.
 */
export function JumpLink({ href, onNavigate, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return (
    <Link
      {...rest}
      href={href}
      onNavigate={(event) => {
        onNavigate?.(event);
        const id = href.slice(href.indexOf("#") + 1);
        window.setTimeout(() => {
          const place = document.getElementById(id);
          // Next.js does not scroll again when the address stays the same.
          place?.scrollIntoView({ behavior: "instant" });
          place?.focus({ preventScroll: true });
        }, 0);
      }}
    />
  );
}
