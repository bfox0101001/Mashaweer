export type OrderStatus = 'pending_pricing' | 'awaiting_payment' | 'preparing' | 'on_the_way' | 'five_mins' | 'arrived' | 'delivered';

export interface Order {
  id: string;
  customerName: string;
  address: string;
  location: { lat: number; lng: number };
  status: OrderStatus;
  isCustom?: boolean;
  customDetails?: string;
  total?: number;
  created_at?: string;
  assignedDriverId?: string;
  isAccepted?: boolean;
}

export const initialOrders: Order[] = [];
