export type UserRole = 'student' | 'staff';
export type Year = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';
export type Department = 'CSE' | 'IT' | 'ECE' | 'EEE' | 'Mech' | 'Civil' | 'AIDS' | 'AIML';
export type PaymentMethod = 'upi' | 'cod';
export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'ready' | 'delivered';
export type PaymentStatus = 'paid' | 'cod' | 'pending';
export type FoodCategory = 'all' | 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'drinks';

export interface User {
  fullName: string;
  email: string;
  year: Year;
  department: Department;
  role: UserRole;
  id: string;
  isBlocked?: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Exclude<FoodCategory, 'all'>;
  image: string;
  isVeg: boolean;
  isEnabled: boolean;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  tokenNumber: string;
  user: User;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: Date;
  estimatedPickup: string;
  transactionId?: string;
}
