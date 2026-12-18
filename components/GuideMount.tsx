"use client";
import dynamic from "next/dynamic";

// Lazy-load the guide panel code so it never blocks page rendering.
const AmityGuide = dynamic(() => import("./AmityGuide"), { ssr: false });

export default function GuideMount() {
  return <AmityGuide />;
}
