"use client";

import { useId, useState } from "react";
import type { BlogMedia } from "@/data/blog-posts";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import ArticleVideo from "./ArticleVideo";

export default function ArticleMedia({ media }: { media: BlogMedia }) {
  const [index, setIndex] = useState(0);
  const id = useId();
  const item = media.items[index];
  const gallery = media.items.length > 1;

  return <section
    aria-label={media.label}
    aria-roledescription={gallery ? "carousel" : undefined}
    data-article-media={media.id}
    className="not-prose my-8 overflow-hidden rounded-[16px] border border-xborder bg-xbg-2"
  >
    <figure className="m-0" key={item.src}>
      <div className="flex aspect-[4/3] items-center justify-center bg-xbg">
        {item.type === "video" ? <ArticleVideo
          src={item.src}
          webm={item.webm}
          poster={item.poster}
          label={item.alt}
        /> : <ResponsiveImage
          src={item.src}
          alt={item.alt}
          sizes="(max-width: 807px) calc(100vw - 48px), 760px"
          className="h-full w-full object-contain"
        />}
      </div>
      <figcaption id={id} className="px-5 py-4 t-body3 text-xsecondary" aria-live="polite" aria-atomic="true">
        {item.caption || item.alt}
      </figcaption>
    </figure>
    {gallery && <div className="flex items-center justify-between gap-3 border-t border-xborder px-5 py-3">
      <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}
        aria-label={`Previous item in ${media.label}`} aria-controls={id}
        className="rounded-lg px-3 py-2 t-body3 text-xprimary hover:bg-xcard disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-xbrand">Previous</button>
      <span className="t-caption text-xtertiary" aria-live="polite">{index + 1} / {media.items.length}</span>
      <button type="button" disabled={index === media.items.length - 1} onClick={() => setIndex(index + 1)}
        aria-label={`Next item in ${media.label}`} aria-controls={id}
        className="rounded-lg px-3 py-2 t-body3 text-xprimary hover:bg-xcard disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-xbrand">Next</button>
    </div>}
  </section>;
}
