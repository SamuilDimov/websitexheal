/* eslint-disable @next/next/no-img-element -- real srcset variants for the static export */
import type { ComponentPropsWithoutRef } from "react";
import publicImages from "@/data/responsive-images.json";
import providerImages from "@/data/responsive-images-provider.json";
import cmsImages from "@/data/cms-images.json";

// next.config.ts inlines PROVIDER_SITE_MODE, so minimal bundles drop the provider showcase entries.
const images = { ...publicImages, ...cmsImages, ...(process.env.PROVIDER_SITE_MODE === "full" ? providerImages : {}) };

export default function ResponsiveImage({ src, alt, sizes = "100vw", ...props }: ComponentPropsWithoutRef<"img"> & { src: string; alt: string }) {
  const image = (images as Record<string, { width: number; height: number; variants: { src: string; width: number }[] }>)[src];
  return <img
    decoding="async"
    loading="lazy"
    width={image?.width}
    height={image?.height}
    {...props}
    src={image?.variants.at(-1)?.src ?? src}
    srcSet={image?.variants.map((variant) => `${variant.src} ${variant.width}w`).join(", ")}
    sizes={sizes}
    alt={alt}
  />;
}
