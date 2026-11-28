export type ProductCategory =
  | 'management'
  | 'learning'
  | 'assessment'
  | 'library'
  | 'programming'
  | 'games'
  | 'other';

export type ProductStatus = 'active' | 'refining' | 'developing' | 'coming_soon';

export interface ProductInternalLink {
  label: string;
  to: string;
}

export interface ProductScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  problemSolved: string;
  category: ProductCategory;
  image: string;
  screenshots: ProductScreenshot[];
  status: ProductStatus;
  statusLabel: string;
  accessRequirement: string;
  websiteUrl: string | null;
  allowExternalAccess: boolean;
  primaryCtaLabel: string;
  detailCtaLabel: string;
  detailUrl: string;
  displayOrder: number;
  featured: boolean;
  targetUsers: string[];
  verifiedFeatures: string[];
  usageGuide: string[];
  developmentDirection?: string;
  sampleContentNote?: string;
  statusNote?: string;
  relatedInternalLinks?: ProductInternalLink[];
}

export interface ProductCategoryMeta {
  id: ProductCategory | 'all';
  label: string;
}
