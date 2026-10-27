"use client";

import type { BlogCategory } from "@/types/content";

interface CategoryFilterProps {
  onCategoryChange: (category: BlogCategory | "all") => void;
  activeCategory: BlogCategory | "all";
  categories: Array<{ slug: BlogCategory; label: string }>;
  allLabel: string;
}

export default function CategoryFilter({
  onCategoryChange,
  activeCategory,
  categories,
  allLabel,
}: CategoryFilterProps) {
  return (
    <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      <button
        type="button"
        onClick={() => onCategoryChange("all")}
        className="chip shrink-0"
        data-active={activeCategory === "all"}
        aria-pressed={activeCategory === "all"}
      >
        {allLabel}
      </button>
      {categories.map((category) => (
        <button
          key={category.slug}
          type="button"
          onClick={() => onCategoryChange(category.slug)}
          className="chip shrink-0"
          data-active={activeCategory === category.slug}
          aria-pressed={activeCategory === category.slug}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
}
