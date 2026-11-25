import type { ComponentProps } from "react";
import ResponsiveImage from "@/components/ui/ResponsiveImage";

/**
 * An app screenshot that follows the site's theme. Both images are in the
 * HTML because the server cannot know the visitor's theme; CSS shows one, and
 * the hidden one is lazy so it is not downloaded while it is display: none.
 */
export default function ThemedScreen({
  darkSrc,
  loading,
  fetchPriority,
  ...props
}: ComponentProps<typeof ResponsiveImage> & { darkSrc?: string }) {
  if (!darkSrc) return <ResponsiveImage loading={loading} fetchPriority={fetchPriority} {...props} />;
  return (
    <>
      <ResponsiveImage loading={loading} fetchPriority={fetchPriority} {...props} data-surface-only="light" />
      <ResponsiveImage {...props} src={darkSrc} loading="lazy" data-surface-only="dark" />
    </>
  );
}
