// src/services/api.ts
// Base API client for all backend calls

import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from localStorage
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }

    // Add interceptor to include token in all requests
    this.client.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    // Handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  // Auth endpoints
  async register(email: string, password: string, name: string) {
    const response = await this.client.post('/api/auth/register', {
      email,
      password,
      name,
    });
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/api/auth/login', {
      email,
      password,
    });
    if (response.data.token) {
      this.setToken(response.data.token);
    }
    return response.data;
  }

  async forgotPassword(email: string) {
    const response = await this.client.post('/api/auth/forgot-password', {
      email,
    });
    return response.data;
  }

  async resetPassword(token: string, password: string) {
    const response = await this.client.post('/api/auth/reset-password', {
      token,
      password,
    });
    return response.data;
  }

  async verifyToken() {
    const response = await this.client.get('/api/auth/verify');
    return response.data;
  }

  // Listings endpoints
  async getListings(params?: any) {
    const response = await this.client.get('/api/listings', { params });
    return response.data;
  }

  async getListingById(id: string) {
    const response = await this.client.get(`/api/listings/${id}`);
    return response.data;
  }

  async createListing(data: any) {
    const response = await this.client.post('/api/listings/create', data);
    return response.data;
  }

  async updateListing(id: string, data: any) {
    const response = await this.client.put(`/api/listings/${id}`, data);
    return response.data;
  }

  async deleteListing(id: string) {
    const response = await this.client.delete(`/api/listings/${id}`);
    return response.data;
  }

  async searchListings(query: string, params?: any) {
    const response = await this.client.get('/api/listings/search', {
      params: { q: query, ...params },
    });
    return response.data;
  }

  // User endpoints
  async getUser(id: string) {
    const response = await this.client.get(`/api/users/profile/${id}`);
    return response.data;
  }

  async getCurrentUser() {
    const response = await this.client.get('/api/users/me');
    return response.data;
  }

  async updateProfile(data: any) {
    const response = await this.client.put('/api/users/profile', data);
    return response.data;
  }

  async uploadProfilePicture(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await this.client.post('/api/users/picture/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  // Reviews endpoints
  async getReviews(listingId: string) {
    const response = await this.client.get(`/api/reviews/listing/${listingId}`);
    return response.data;
  }

  async createReview(listingId: string, data: any) {
    const response = await this.client.post('/api/reviews/create', {
      ...data,
      listing_id: listingId,
    });
    return response.data;
  }

  // Favorites endpoints
  async getFavorites() {
    const response = await this.client.get('/api/favorites');
    return response.data;
  }

  async addFavorite(listingId: string) {
    const response = await this.client.post(`/api/favorites/${listingId}`);
    return response.data;
  }

  async removeFavorite(listingId: string) {
    const response = await this.client.delete(`/api/favorites/${listingId}`);
    return response.data;
  }

  // Admin endpoints
  async getAdminListings() {
    const response = await this.client.get('/api/admin/listings');
    return response.data;
  }

  async approveListing(id: string) {
    const response = await this.client.post(`/api/admin/listings/${id}/approve`);
    return response.data;
  }

  async rejectListing(id: string, reason: string) {
    const response = await this.client.post(`/api/admin/listings/${id}/reject`, {
      reason,
    });
    return response.data;
  }

  async getAdminStats() {
    const response = await this.client.get('/api/admin/stats');
    return response.data;
  }

  async createAdminAd(data: any) {
    const response = await this.client.post('/api/admin/post-ads/create', data);
    return response.data;
  }

  // Payments endpoints
  async createNowPayment(data: any) {
    const response = await this.client.post('/api/payments/nowpayments', data);
    return response.data;
  }

  async getPaymentStatus(id: string) {
    const response = await this.client.get(`/api/payments/status/${id}`);
    return response.data;
  }

  // Messages endpoints
  async getConversations() {
    const response = await this.client.get('/api/messages/conversations');
    return response.data;
  }

  async getMessages(conversationId: string) {
    const response = await this.client.get(`/api/messages/${conversationId}`);
    return response.data;
  }

  async sendMessage(conversationId: string, message: string) {
    const response = await this.client.post('/api/messages/send', {
      conversation_id: conversationId,
      message,
    });
    return response.data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
