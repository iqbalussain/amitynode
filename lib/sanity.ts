import { createClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";

export const sanityProjectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "fnw958vd";
export const sanityDataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const sanityApiVersion = "2026-12-17";

export const sanityClient = createClient({
  projectId: sanityProjectId,
  dataset: sanityDataset,
  apiVersion: sanityApiVersion,
  useCdn: true,
  perspective: "published",
});

const builder = createImageUrlBuilder(sanityClient);

/** Build an optimised Sanity CDN image URL (respects hotspot/crop from the Studio). */
export function urlForImage(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}
