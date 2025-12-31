/**
 * Comparison View Page
 * 
 * Side-by-side comparison of original vs optimized article.
 * Shows both versions simultaneously for easy comparison.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { fetchArticleById } from '../services/api';

export default function ComparisonView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadArticle = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchArticleById(id);
        setArticle(data.article || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [id]);

  if (loading) {
    return <LoadingSpinner text="Loading comparison..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;
  }

  if (!article || !article.optimizedContent) {
    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                No Optimized Version Available
              </h3>
              <p className="text-yellow-700 dark:text-yellow-300">
                This article does not have an AI-optimized version yet.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { title, content, optimizedContent, optimizedTitle } = article;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Comparison View
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Compare the original and AI-optimized versions side by side
        </p>
      </div>

      {/* Comparison Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Original Version */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <div className="bg-gray-100 dark:bg-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Original Version
            </h2>
          </div>
          <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              {title}
            </h3>
            <MarkdownRenderer content={content} />
          </div>
        </div>

        {/* Optimized Version */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden border-2 border-purple-500">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-4">
            <h2 className="text-xl font-bold text-white">
              AI-Optimized Version ✨
            </h2>
          </div>
          <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              {optimizedTitle || title}
            </h3>
            <MarkdownRenderer content={optimizedContent} />
          </div>
        </div>
      </div>

      {/* Key Improvements Section */}
      <div className="mt-8 bg-purple-50 dark:bg-purple-900/20 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
        <h3 className="text-xl font-bold text-purple-900 dark:text-purple-100 mb-4">
          What's Different?
        </h3>
        <ul className="space-y-2 text-purple-800 dark:text-purple-300">
          <li className="flex items-start space-x-2">
            <span>✓</span>
            <span>Enhanced structure with better heading hierarchy</span>
          </li>
          <li className="flex items-start space-x-2">
            <span>✓</span>
            <span>Improved formatting with bullet points and lists</span>
          </li>
          <li className="flex items-start space-x-2">
            <span>✓</span>
            <span>SEO-optimized content matching top-ranking articles</span>
          </li>
          <li className="flex items-start space-x-2">
            <span>✓</span>
            <span>More engaging and comprehensive coverage</span>
          </li>
          <li className="flex items-start space-x-2">
            <span>✓</span>
            <span>Professional writing style and tone</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
