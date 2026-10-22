import ResponsiveImage from "@/components/ui/ResponsiveImage";

/**
 * A flat screenshot of the workspace, framed the way the page frames every
 * one: a rounded tile with a hairline, so a light screen holds its edge on the
 * dark page. With `open`, the tile links to the full-size image, because dense
 * desktop UI is worth reading at its own size.
 */
export default function WorkspaceShot({
  src,
  alt,
  open,
  sizes,
  className = "",
}: {
  src: string;
  alt: string;
  open?: string;
  sizes: string;
  className?: string;
}) {
  const image = <ResponsiveImage src={src} alt={alt} sizes={sizes} className="h-auto w-full" />;

  if (!open) return <div className={`pro-shot ${className}`}>{image}</div>;

  return (
    <a
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={open}
      className={`pro-shot block ${className}`}
    >
      {image}
    </a>
  );
}
