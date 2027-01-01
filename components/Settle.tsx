"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/motion";
import { settle } from "@/lib/settle";

/** Lays out the rest of the page once the first screen is up. See lib/settle.ts. */
export function Settle() {
  useEffect(() => settle(() => ScrollTrigger.refresh()), []);
  return null;
}
