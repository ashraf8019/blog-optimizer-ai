/**
 * API Service for Blog Articles
 * 
 * This module handles all HTTP requests to the backend API.
 * It provides functions to fetch articles, individual article details,
 * and handles errors gracefully.
 */

import axios from 'axios';

// Base API URL - uses proxy in development, direct URL in production
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('[API Error]', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response received
      console.error('[API Error] No response received:', error.request);
    } else {
      // Error in request setup
      console.error('[API Error]', error.message);
    }
    return Promise.reject(error);
  }
);

/**
 * Fetch all articles with optional filters
 * @param {Object} params - Query parameters (page, limit, search, etc.)
 * @returns {Promise<Object>} Articles and pagination data
 */
export const fetchArticles = async (params = {}) => {
  try {
    const response = await api.get('/articles', { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch articles');
  }
};

/**
 * Fetch a single article by ID
 * @param {string} id - Article ID
 * @returns {Promise<Object>} Article details
 */
export const fetchArticleById = async (id) => {
  try {
    const response = await api.get(`/articles/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch article');
  }
};

/**
 * Search articles by keyword
 * @param {string} searchTerm - Search query
 * @returns {Promise<Array>} Matching articles
 */
export const searchArticles = async (searchTerm) => {
  try {
    const response = await api.get('/articles/search', {
      params: { q: searchTerm },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to search articles');
  }
};

/**
 * Fetch oldest articles
 * @param {number} limit - Number of articles to fetch
 * @returns {Promise<Array>} Oldest articles
 */
export const fetchOldestArticles = async (limit = 5) => {
  try {
    const response = await api.get('/articles/oldest');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch oldest articles');
  }
};

/**
 * Fetch API info/documentation
 * @returns {Promise<Object>} API information
 */
export const fetchApiInfo = async () => {
  try {
    const response = await api.get('/');
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch API info');
  }
};

export default api;
