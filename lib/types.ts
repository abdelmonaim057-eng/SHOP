export type Language = "en" | "ar" | "fr";

export type ProductVariant = {
  size?: string;
  color?: string;
  stock?: number | string;
};

export type Product = {
  id: string;
  name: string;
  nameFr?: string;
  nameEn?: string;
  description?: string;
  descriptionFr?: string;
  descriptionEn?: string;
  category: string;
  image: string;
  images?: string[];
  price: number | string | null;
  stock: number | string;
  status: string;
  sizes?: string[];
  colors?: string[];
  variants?: ProductVariant[];
  createdAt?: number | string;
};

export type StoreSettings = {
  languageDefault?: Language;
  shopName?: string;
  city?: string;
  currency?: string;
  deliveryMode?: string;
  announcementAr?: string;
  announcementFr?: string;
  announcementEn?: string;
  whatsapp?: string;
  instagram?: string;
  deliveryTextAr?: string;
  deliveryTextFr?: string;
  deliveryTextEn?: string;
  returnsTextAr?: string;
  returnsTextFr?: string;
  returnsTextEn?: string;
  paymentTextAr?: string;
  paymentTextFr?: string;
  paymentTextEn?: string;
  legalName?: string;
  commercialRegister?: string;
  legalAddress?: string;
  deliveryRates?: Record<string, number | string | null>;
  defaultDeliveryFee?: number | string | null;
  cashOnDeliveryEnabled?: boolean;
};

export type StoreSnapshot = {
  products: Product[];
  settings: StoreSettings;
};

export type CartItem = {
  key: string;
  productId: string;
  qty: number;
  size: string;
  color: string;
};

export type CouponResult = {
  valid: boolean;
  code?: string;
  discountAmount?: number;
  [key: string]: unknown;
};

export type OrderResult = {
  order: {
    id: string;
    status: string;
    subtotal: number;
    discountAmount?: number;
    total: number | null;
  };
};
