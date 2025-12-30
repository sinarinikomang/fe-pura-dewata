const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const apiService = {
  // GET pura list dengan filters
  async getPuraList(params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/pura?${queryParams}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch pura: ${response.statusText}`);
    }
    
    return response.json();
  },

  // GET single pura by ID atau slug
  async getPuraDetail(identifier) {
    const response = await fetch(`${API_BASE_URL}/pura/${identifier}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Pura not found');
      }
      throw new Error(`Failed to fetch pura detail: ${response.statusText}`);
    }
    
    return response.json();
  },

  // GET kabupaten untuk filter
  async getKabupaten() {
    const response = await fetch(`${API_BASE_URL}/kabupaten`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch kabupaten: ${response.statusText}`);
    }
    
    return response.json();
  },

  // GET kategori pura
  async getKategoriPura() {
    const response = await fetch(`${API_BASE_URL}/kategori-pura`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch kategori pura: ${response.statusText}`);
    }
    
    return response.json();
  }
};