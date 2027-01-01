"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { disturb } from "@/lib/signal";
import { duration, ease, gsap, prefersReducedMotion } from "@/lib/motion";

type Flight = {
  href: string;
  overlay: HTMLElement;
  clone: HTMLElement;
  size: { w: number; h: number };
  timeout: number;
};
type Open = (href: string, media: HTMLElement) => boolean;

const TransitionContext = createContext<Open>(() => false);

const place = (rect: DOMRect) => ({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });

/** Running animations are not part of the markup, so what they show right now is written into the copy. */
function stillCopy(source: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement;
  const from = Array.from(source.querySelectorAll<HTMLElement>("*"));
  const to = copy.querySelectorAll<HTMLElement>("*");
  source.getAnimations({ subtree: true }).forEach(({ effect }) => {
    const { target, pseudoElement } = effect as KeyframeEffect;
    const part = pseudoElement ? undefined : to[from.indexOf(target as HTMLElement)];
    if (!part) return;
    const { transform, opacity } = getComputedStyle(target!);
    part.style.transform = transform;
    part.style.opacity = opacity;
  });
  return copy;
}

/**
 * Carries a project demo across a route change. A still copy goes into a fixed
 * overlay, the route changes underneath, and the overlay lands on
 * whatever the new page marks with [data-landing]. Back/forward and plain links
 * never start a flight: the new page fades in briefly and the strings take the
 * hit. Reduced motion gets an ordinary navigation.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const page = useRef<HTMLDivElement>(null);
  const flight = useRef<Flight | null>(null);
  const shown = useRef(pathname);

  const end = useCallback(() => {
    const current = flight.current;
    flight.current = null;
    if (current) {
      window.clearTimeout(current.timeout);
      gsap.killTweensOf([current.overlay, current.clone]);
      current.overlay.remove();
    }
    if (page.current) {
      gsap.killTweensOf(page.current);
      gsap.set(page.current, { clearProps: "opacity" });
    }
  }, []);

  const open = useCallback<Open>(
    (href, media) => {
      if (flight.current) return true;
      const picture = media.firstElementChild as HTMLElement | null;
      if (!picture || prefersReducedMotion()) return false;

      const overlay = document.createElement("div");
      overlay.className = "flight";
      overlay.setAttribute("aria-hidden", "true");
      overlay.inert = true;
      // A still copy at its original size. It is scaled, never reflowed.
      const clone = stillCopy(picture);
      const from = media.getBoundingClientRect();
      const size = { w: picture.offsetWidth, h: picture.offsetHeight };
      overlay.append(clone);
      gsap.set(overlay, place(from));
      gsap.set(clone, { width: size.w, height: size.h, xPercent: -50, yPercent: -50 });
      document.body.append(overlay);

      flight.current = { href, overlay, clone, size, timeout: window.setTimeout(end, 5000) };
      gsap.to(page.current, { opacity: 0, duration: 0.25, ease: ease.out, overwrite: true });
      disturb(8);
      router.push(href);
      return true;
    },
    [router, end],
  );

  useLayoutEffect(() => {
    const current = flight.current;
    const moved = shown.current !== pathname;
    shown.current = pathname;
    if (!current) {
      if (!moved || prefersReducedMotion()) return;
      gsap.fromTo(page.current, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: ease.out, clearProps: "opacity" });
      return disturb(6);
    }
    const landing = page.current?.querySelector<HTMLElement>("[data-landing]");
    if (pathname.replace(/\/$/, "") !== current.href || !landing) return end();

    window.scrollTo({ top: 0, behavior: "instant" });
    const copy = page.current!.querySelectorAll("[data-arrive]");
    gsap.killTweensOf(page.current);
    gsap.set(page.current, { opacity: 1 });
    gsap.set(landing, { visibility: "hidden" });
    gsap.set(copy, { opacity: 0, y: 24 });
    const to = landing.getBoundingClientRect();
    gsap.to(current.clone, {
      scale: Math.max(to.width / current.size.w, to.height / current.size.h),
      duration: duration.major,
      ease: ease.travel,
    });
    gsap.to(current.overlay, {
      ...place(to),
      duration: duration.major,
      ease: ease.travel,
      onComplete() {
        gsap.set(landing, { clearProps: "visibility" });
        gsap.to(copy, {
          opacity: 1,
          y: 0,
          duration: duration.reveal,
          stagger: 0.06,
          ease: ease.out,
          clearProps: "opacity,transform",
        });
        // The live demo is underneath; dissolve the still copy into it.
        gsap.to(current.overlay, { opacity: 0, duration: duration.micro, onComplete: end });
      },
    });
  }, [pathname, end]);

  useEffect(() => end, [end]);

  return (
    <TransitionContext value={open}>
      <div ref={page}>{children}</div>
    </TransitionContext>
  );
}

/** A link that flies the nearest [data-flight] element to the next page. */
export function ProjectLink({ onClick, href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const open = useContext(TransitionContext);

  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (event.defaultPrevented || !plain) return;
    const media = event.currentTarget.closest("[data-project]")?.querySelector<HTMLElement>("[data-flight]");
    if (media && open(href, media)) event.preventDefault();
  };

  return <Link href={href} onClick={handle} {...props} />;
}
