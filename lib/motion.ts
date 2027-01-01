"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whenReady } from "./settle";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/** Seconds. CSS equivalents live in app/globals.css. */
export const duration = { micro: 0.15, reveal: 0.6, major: 0.7 } as const;

/** Entrances decelerate; anything that changes place uses `travel`. */
export const ease = { out: "power3.out", travel: "expo.inOut", scrub: "none" } as const;

const REDUCE = "(prefers-reduced-motion: reduce)";

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const prefersReducedMotion = () => window.matchMedia(REDUCE).matches;
export const useReducedMotion = () => useMedia(REDUCE);

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Runs GSAP setup scoped to `ref` and reverts all of it on unmount.
 * Never runs when reduced motion is requested, so the CSS layout has to be
 * the finished composition on its own. `build` must be defined at module level.
 */
export function useScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  build: (root: T, isDesktop: boolean) => void | (() => void),
) {
  useIsoLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    const cancel = whenReady(root, () => mm.add(
      // `portrait` is unused below, but turning the screen changes the layout, so
      // listing it makes GSAP undo its inline transforms and build again.
      { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 768px)", portrait: "(orientation: portrait)" },
      (context) => {
        const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean };
        if (motion) return build(root, desktop) ?? undefined;
      },
    ));
    return () => {
      cancel();
      mm.revert();
    };
  }, [ref, build]);
}

/**
 * For reveals that play once. `hide` may only write styles and `play` runs when
 * the element arrives, so nothing here measures the page while it loads.
 */
export function playOnce(root: HTMLElement, hide: () => void, play: () => gsap.core.Animation, restore: () => void) {
  let animation: gsap.core.Animation | undefined;
  hide();
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      animation = play();
    },
    { rootMargin: "0px 0px -4% 0px" },
  );
  observer.observe(root);
  return () => {
    observer.disconnect();
    animation?.kill();
    restore();
  };
}

/** True while `ref` is on screen and the tab is visible. Demos only run then. */
export function useOnScreen(ref: RefObject<Element | null>) {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let inside = false;
    const update = () => setOnScreen(inside && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inside = entry.isIntersecting;
        update();
      },
      { threshold: 0.25 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
  return onScreen;
}

export { gsap, ScrollTrigger };
