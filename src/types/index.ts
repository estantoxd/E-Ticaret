// TypeScript tip tanımları

// Sepet ürünü
export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
  slug: string;
}

// Ürün (API'den gelen)
export interface ProductWithCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  comparePrice: number | null;
  images: string[];
  stock: number;
  isActive: boolean;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Sipariş (API'den gelen)
export interface OrderWithItems {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  address: string;
  city: string;
  phone: string;
  note: string | null;
  paymentId: string | null;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    price: number;
    product: {
      id: string;
      name: string;
      slug: string;
      images: string[];
    };
  }[];
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
}

// Dashboard istatistikleri
export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  recentOrders: OrderWithItems[];
  dailyRevenue: { date: string; revenue: number }[];
}

// API yanıt formatı
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Ürün filtre parametreleri
export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "price_asc" | "price_desc" | "newest" | "name";
  page?: number;
  limit?: number;
}

// Sayfalama
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
