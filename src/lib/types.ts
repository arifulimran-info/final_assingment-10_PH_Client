export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  image?: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
}

export interface ManagerInfo {
  name?: string;
  businessName?: string;
  businessImage?: string;
  description?: string;
  phone?: string;
  address?: string;
}

export interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  images?: string[];
  pricePerPerson: number;
  minGuests: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  status: "published" | "hidden";
  managerId: string;
  manager?: ManagerInfo;
  createdAt?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

export type BookingStatus =
  | "pending" | "confirmed" | "preparation" | "in_progress" | "completed" | "rejected" | "cancelled";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export interface Booking {
  _id: string;
  packageId: string;
  packageName: string;
  packageImage?: string;
  category?: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  managerId: string;
  managerName?: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialInstructions?: string;
  pricePerPerson: number;
  totalAmount: number;
  menuItems?: MenuItem[];
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  flagged?: boolean;
  flagNote?: string;
  reviewed?: boolean;
  transaction?: Transaction | null;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  bookingId: string;
  packageName?: string;
  customerName: string;
  customerEmail?: string;
  managerName?: string;
  amount: number;
  method: string;
  status: "pending" | "paid" | "failed" | "refunded";
  createdAt: string;
}

export interface Review {
  _id: string;
  customerName: string;
  customerImage?: string;
  rating: number;
  comment: string;
  packageName?: string;
  createdAt: string;
}

export interface AppNotification {
  _id: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface StatusCount { status: string; count: number }
export interface MonthRevenue { month: string; revenue: number }
export interface PopularPackage { name: string; bookings: number }

export interface AppUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  role: "admin" | "manager" | "customer";
  isActive?: boolean;
  createdAt?: string;
}
