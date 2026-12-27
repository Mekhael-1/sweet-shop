import type { CateringStatus, L10n, OrderStatus } from '@shared/types';
export const orderStatuses: OrderStatus[] = ['pending', 'preparing', 'out_for_delivery', 'done', 'cancelled'];
export const orderStatusLabel: Record<OrderStatus, L10n> = {
  pending: { ar: 'قيد الانتظار', en: 'Pending' }, preparing: { ar: 'قيد التحضير', en: 'Preparing' },
  out_for_delivery: { ar: 'في الطريق', en: 'Out for delivery' }, done: { ar: 'تم التسليم', en: 'Delivered' }, cancelled: { ar: 'ملغي', en: 'Cancelled' },
};
export const cateringStatuses: CateringStatus[] = ['new', 'contacted', 'confirmed', 'declined'];
export const cateringStatusLabel: Record<CateringStatus, L10n> = {
  new: { ar: 'جديد', en: 'New' }, contacted: { ar: 'تم التواصل', en: 'Contacted' }, confirmed: { ar: 'مؤكد', en: 'Confirmed' }, declined: { ar: 'مرفوض', en: 'Declined' },
};
