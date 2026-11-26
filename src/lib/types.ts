export type Category = { id: string; name: string; slug: string; position: number };

export type ProductImage = { id: string; product_id: string; url: string; position: number; color: string | null };

export type ProductVariant = {
  id: string;
  product_id: string;
  color: string | null;
  size: string;
  available: boolean;
  stock: number | null;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  category_id: string | null;
  price: number;
  promo_price: number | null;
  is_active: boolean;
  is_featured: boolean;
  /** entra no combo "leve X por R$ Y" */
  in_combo: boolean;
  created_at: string;
};

export type ProductFull = Product & {
  product_images: ProductImage[];
  product_variants: ProductVariant[];
  categories: Pick<Category, "name" | "slug"> | null;
};

export type Settings = {
  id: number;
  store_name: string;
  slogan: string | null;
  whatsapp_number: string;
  logo_url: string | null;
  instagram: string | null;
  announcement: string | null;
  black_friday: boolean;
  combo_enabled: boolean;
  combo_qty: number;
  combo_price: number;
};
