export interface ProductVariant {
  id: string;
  name: string;
  colorCode?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  content: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  images: string[];
  rating: number;
  reviews: number;
  isNew?: boolean;
  isBestseller?: boolean;
  ingredients?: string[];
  howToUse?: string;
  variants?: ProductVariant[];
  reviewsList?: Review[];
  discount?: number;
  discountedPrice?: number;
  stock?: number;
  isActive?: boolean;
}

export const categories = [
  'All',
  'Skincare',
  'Makeup',
  'Body Care',
  'Fragrance',
  'Sets'
];
