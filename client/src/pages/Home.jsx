/**
 * Home Page / Article List
 * 
 * Displays all articles in a responsive grid layout with:
 * - Search functionality
 * - Pagination
 * - Loading and error states
 * - Filter for optimized articles
 */

import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import ArticleCard from '../components/ArticleCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { fetchArticles, searchArticles } from '../services/api';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showOptimizedOnly, setShowOptimizedOnly] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  // Fetch articles
  const loadArticles = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchArticles({
        page,
        limit: 12,
        sort: '-createdAt',
      });

      setArticles(data.articles);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Search articles
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      loadArticles();
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await searchArticles(searchTerm);
      setArticles(data.articles || data);
      setPagination({ currentPage: 1, totalPages: 1, totalItems: data.length });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadArticles();
  }, []);

  // Filter articles
  const filteredArticles = showOptimizedOnly
    ? articles.filter((article) => article.optimizedContent)
    : articles;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Explore Our Blog Articles
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Discover insights and knowledge powered by AI-optimized content
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </form>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowOptimizedOnly(!showOptimizedOnly)}
          className={`inline-flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-colors ${
            showOptimizedOnly
              ? 'bg-purple-600 text-white hover:bg-purple-700'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
          }`}
        >
          <Filter className="w-5 h-5" />
          <span>AI Optimized Only</span>
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
        <p>
          Showing {filteredArticles.length} of {pagination.totalItems} articles
        </p>
        {showOptimizedOnly && (
          <p className="text-purple-600 dark:text-purple-400 font-medium">
            Filtered: AI-optimized articles only
          </p>
        )}
      </div>

      {/* Loading State */}
      {loading && <LoadingSpinner text="Loading articles..." />}

      {/* Error State */}
      {error && !loading && (
        <ErrorMessage message={error} onRetry={() => loadArticles()} />
      )}

      {/* Articles Grid */}
      {!loading && !error && (
        <>
          {filteredArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article) => (
                <ArticleCard key={article._id} article={article} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                {searchTerm
                  ? 'No articles found matching your search.'
                  : 'No articles available yet.'}
              </p>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && !searchTerm && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <button
                onClick={() => loadArticles(pagination.currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>

              <span className="text-gray-600 dark:text-gray-400">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                onClick={() => loadArticles(pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
