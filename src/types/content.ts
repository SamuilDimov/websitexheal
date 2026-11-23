export type BlogCategory = string;

export interface BlogSummary {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  image: string;
  previewVideo?: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  imagePosition?: string;
  category: BlogCategory;
  author: {
    name: string;
    image: string;
  };
  readingTime: number;
  featured?: boolean;
}

export interface GuideNavigationCategory {
  slug: string;
  label: string;
  icon: string;
  guides: Array<{
    slug: string;
    title: string;
  }>;
}
