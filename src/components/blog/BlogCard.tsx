"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import BlogVideoPreview from "./BlogVideoPreview";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { Link } from "@/i18n/navigation";
import type { BlogCategory, BlogSummary } from "@/types/content";

interface BlogCardProps {
  post: BlogSummary;
  featured?: boolean;
  categoryLabels: Record<BlogCategory, string>;
  minReadLabel: string;
}

export default function BlogCard({
  post,
  featured,
  categoryLabels,
  minReadLabel,
}: BlogCardProps) {
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    if (!post.previewVideo) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setPaused(motion.matches || Boolean(connection?.saveData));
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, [post.previewVideo]);

  const contain = post.previewVideo || post.imageFit === "contain";

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`surface-card-feature group flex h-full min-w-0 flex-col overflow-hidden no-underline ${
        featured ? "lg:grid lg:grid-cols-12 lg:items-stretch" : ""
      }`}
    >
      {/* One media ratio for every cover, so rows line up and videos are never cropped. */}
      <div
        className={`relative aspect-[16/10] overflow-hidden ${post.previewVideo ? "bg-white" : "bg-xbg-2"} ${
          featured ? "lg:col-span-7 lg:aspect-auto lg:min-h-[400px]" : ""
        }`}
      >
        <ResponsiveImage
          src={post.image}
          alt=""
          sizes={featured ? "(max-width: 1023px) calc(100vw - 48px), 640px" : "(max-width: 767px) calc(100vw - 48px), (max-width: 1023px) 50vw, 368px"}
          className={`absolute inset-0 h-full w-full ${contain ? "object-contain" : "object-cover"}`}
          style={{ objectPosition: post.imagePosition }}
        />
        {post.previewVideo && <BlogVideoPreview src={post.previewVideo} poster={post.image} paused={paused} position={post.imagePosition} />}
      </div>

      <div
        className={`flex flex-1 flex-col gap-3 p-6 ${
          featured ? "lg:col-span-5 lg:justify-center lg:gap-4 lg:p-10" : ""
        }`}
      >
        <div className="t-data flex flex-wrap items-center gap-x-3 text-xtertiary">
          <span className="text-xbrand">{categoryLabels[post.category]}</span>
          <span>
            {post.readingTime} {minReadLabel}
          </span>
        </div>

        <h2 className={`text-xprimary ${featured ? "t-h2 max-w-[20ch]" : "t-h4 line-clamp-3"}`}>{post.title}</h2>

        <p className={`t-body2 text-xsecondary ${featured ? "" : "line-clamp-3"}`}>{post.excerpt}</p>

        <div className="mt-auto flex items-center gap-2.5 border-t border-xborder pt-4">
          <Image
            src={post.author.image}
            alt={post.author.name}
            width={28}
            height={28}
            className="rounded-full object-cover ring-1 ring-xborder"
            style={{ width: 28, height: 28 }}
          />
          <span className="t-body3 text-xsecondary">{post.author.name}</span>
          <span className="t-body3 ms-1.5 text-xtertiary">{post.date}</span>
        </div>
      </div>
    </Link>
  );
}
