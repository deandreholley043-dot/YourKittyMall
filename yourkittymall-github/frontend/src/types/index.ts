// src/types/index.ts
// TypeScript types for the entire application

// User types
export interface User {
  id: number;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  location?: string;
  role: 'user' | 'admin';
  verified: boolean;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Listing types
export interface Listing {
  id: number;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  price_max?: number;
  location: string;
  region: string;
  user_id: number;
  images: string[];
  rating: number;
  review_count: number;
  status: 'active' | 'expired' | 'pending';
  admin_created: boolean;
  verified: boolean;
  created_at: string;
  expires_at: string;
  user?: User;
}

export interface ListingsResponse {
  listings: Listing[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateListingInput {
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  price: number;
  price_max?: number;
  location: string;
  region: string;
  phone: string;
  email?: string;
  website?: string;
  whatsapp?: string;
  telegram?: string;
  instagram?: string;
  images: string[];
  featured?: boolean;
  color?: string;
  require_verification?: boolean;
}

// Review types
export interface Review {
  id: number;
  listing_id: number;
  user_id: number;
  rating: number;
  title: string;
  text: string;
  helpful_count: number;
  created_at: string;
  user: User;
}

export interface CreateReviewInput {
  rating: number;
  title: string;
  text: string;
}

// Payment types
export interface Payment {
  id: number;
  user_id: number;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  method: 'nowpayments' | 'stripe';
  payment_id: string;
  created_at: string;
}

export interface CreatePaymentInput {
  subscription_id?: number;
  amount: number;
  currency: string;
  method: 'nowpayments' | 'stripe';
}

// Message types
export interface Message {
  id: number;
  conversation_id: number;
  user_id: number;
  text: string;
  created_at: string;
  user: User;
}

export interface Conversation {
  id: number;
  participants: User[];
  last_message?: Message;
  updated_at: string;
}

// Admin types
export interface AdminStats {
  total_users: number;
  active_listings: number;
  total_revenue: number;
  pending_approvals: number;
  users_this_month: number;
  listings_this_month: number;
  revenue_this_month: number;
}

export interface PendingListing {
  id: number;
  title: string;
  user: User;
  category: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
}

// Filter types
export interface ListingFilters {
  category?: string;
  region?: string;
  min_price?: number;
  max_price?: number;
  verified_only?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'rating';
}

// Error types
export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}
