/**
 * Article Detail Page
 * 
 * Displays full article content with:
 * - Toggle between original and optimized version
 * - Article metadata
 * - References/citations
 * - Navigation buttons
 */

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  User,
  ExternalLink,
  Sparkles,
  GitCompare,
} from 'lucide-react';
import { format } from 'date-fns';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { fetchArticleById } from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showOptimized, setShowOptimized] = useState(false);

  // Fetch article
  useEffect(() => {
    const loadArticle = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchArticleById(id);
        setArticle(data.article || data);
        
        // Default to optimized if available
        if (data.article?.optimizedContent || data.optimizedContent) {
          setShowOptimized(true);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [id]);

  if (loading) {
    return <LoadingSpinner text="Loading article..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;
  }

  if (!article) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400 text-lg">Article not found.</p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 mt-4 text-primary-600 dark:text-primary-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    );
  }

  const {
    title,
    content,
    author,
    publishedDate,
    url,
    optimizedContent,
    optimizedTitle,
    optimizationMetadata,
  } = article;

  const formattedDate = publishedDate
    ? format(new Date(publishedDate), 'MMMM dd, yyyy')
    : 'Date unknown';

  const hasOptimized = !!optimizedContent;
  const displayContent = showOptimized && hasOptimized ? optimizedContent : content;
  const displayTitle = showOptimized && optimizedTitle ? optimizedTitle : title;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Article Header */}
      <article className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        {/* Version Toggle */}
        {hasOptimized && (
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-white">
                <Sparkles className="w-5 h-5" />
                <span className="font-medium">
                  This article has an AI-optimized version
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowOptimized(false)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    !showOptimized
                      ? 'bg-white text-purple-600'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  Original
                </button>
                <button
                  onClick={() => setShowOptimized(true)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    showOptimized
                      ? 'bg-white text-purple-600'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  Optimized
                </button>
                <Link
                  to={`/article/${id}/compare`}
                  className="px-4 py-2 bg-white text-purple-600 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors inline-flex items-center space-x-1"
                >
                  <GitCompare className="w-4 h-4" />
                  <span>Compare</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Title and Meta */}
        <div className="px-6 py-8 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {displayTitle}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span>{author || 'Unknown Author'}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>{formattedDate}</span>
            </div>

            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-primary-600 dark:text-primary-400 hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Source</span>
              </a>
            )}
          </div>

          {/* Optimization Info */}
          {showOptimized && optimizationMetadata && (
            <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <p className="text-sm text-purple-800 dark:text-purple-300">
                <strong>Optimized by:</strong> {optimizationMetadata.provider} (
                {optimizationMetadata.model})
                {optimizationMetadata.optimizedAt && (
                  <span>
                    {' '}
                    on{' '}
                    {format(
                      new Date(optimizationMetadata.optimizedAt),
                      'MMM dd, yyyy'
                    )}
                  </span>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="px-6 py-8">
          <MarkdownRenderer content={displayContent} />
        </div>

        {/* References (if optimized) */}
        {showOptimized &&
          optimizationMetadata?.references &&
          optimizationMetadata.references.length > 0 && (
            <div className="px-6 py-8 border-t border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                References
              </h2>
              <ul className="space-y-2">
                {optimizationMetadata.references.map((ref, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-gray-600 dark:text-gray-400">
                      {index + 1}.
                    </span>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      {ref.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
      </article>
    </div>
  );
}
