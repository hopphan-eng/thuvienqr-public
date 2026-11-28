export type ProductCategory =
  | 'management'
  | 'learning'
  | 'assessment'
  | 'library'
  | 'programming'
  | 'games'
  | 'other';

export type ProductStatus = 'active' | 'developing' | 'coming_soon';

export interface ProductInternalLink {
  label: string;
  to: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: ProductCategory;
  image: string;
  status: ProductStatus;
  statusLabel: string;
  websiteUrl: string | null;
  allowExternalAccess: boolean;
  primaryCtaLabel: string;
  detailCtaLabel: string;
  detailUrl: string;
  displayOrder: number;
  featured: boolean;
  targetUsers: string[];
  highlights?: string[];
  developmentDirection?: string;
  sampleContentNote?: string;
  statusNote?: string;
  relatedInternalLinks?: ProductInternalLink[];
}

export interface ProductCategoryMeta {
  id: ProductCategory | 'all';
  label: string;
}
