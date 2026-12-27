export type Lang = 'ar' | 'en';
export interface L10n { ar: string; en: string }
export type Category = 'oriental' | 'western' | 'bakery' | 'chocolate' | 'drinks' | 'boxes';
export interface Variant { id: string; label: L10n; priceDelta: number }
export interface BundleItem { productId: string; qty: number }
export interface Product {
  id: string; slug: string; name: L10n; description: L10n; category: Category;
  basePrice: number; image: string; stock: number; flavor: string;
  glutenFree: boolean; sugarFree: boolean; allergens: string[]; ingredients: L10n;
  sizes: Variant[]; bestSeller: boolean;
  occasions?: string[]; bundleItems?: BundleItem[]; saving?: number;
}
export interface CartLine { productId: string; sizeId: string; qty: number }
export interface OrderInput {
  lines: CartLine[]; customer: { name: string; phone: string; address?: string };
  fulfillment: 'delivery' | 'pickup'; slot: string; coupon?: string;
}
export type OrderStatus = 'pending' | 'preparing' | 'out_for_delivery' | 'done' | 'cancelled';
export interface Order { id: string; total: number; discount: number; status: OrderStatus; createdAt: string; input: OrderInput }

export interface Occasion { id: string; name: L10n; blurb: L10n; image: string }
export interface Testimonial { id: string; name: string; city: L10n; text: L10n; rating: number; avatar: string }
export interface FaqItem { id: string; q: L10n; a: L10n }
export interface CateringPackage { id: string; name: L10n; pricePerGuest: number; minGuests: number; includes: L10n[]; image: string }
export type CateringStatus = 'new' | 'contacted' | 'confirmed' | 'declined';
export interface CateringRequest {
  id: string; createdAt: string; status: CateringStatus; name: string; phone: string;
  eventType: string; eventDate: string; guests: number; packageId?: string; notes?: string;
}
