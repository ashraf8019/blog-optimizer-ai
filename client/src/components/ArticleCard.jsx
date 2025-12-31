/**
 * ArticleCard Component
 * 
 * Displays article preview in card format with:
 * - Thumbnail image
 * - Title, excerpt, author, date
 * - Badge indicating if article has been AI-optimized
 * - Hover effects and animations
 */

import { Link } from 'react-router-dom';
import { Calendar, User, Sparkles, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export default function ArticleCard({ article }) {
  const {
    _id,
    title,
    content,
    author,
    publishedDate,
    imageUrl,
    optimizedContent,
    url,
  } = article;

  // Create excerpt from content
  const excerpt = content?.substring(0, 150) + '...' || 'No content available';

  // Format date
  const formattedDate = publishedDate
    ? format(new Date(publishedDate), 'MMM dd, yyyy')
    : 'Date unknown';

  // Check if article has been optimized
  const isOptimized = !!optimizedContent;

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 dark:border-gray-700">
      {/* Optimized Badge */}
      {isOptimized && (
        <div className="absolute top-3 right-3 z-10">
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg">
            <Sparkles className="w-3 h-3" />
            <span>AI Optimized</span>
          </span>
        </div>
      )}

      {/* Image */}
      <Link to={`/article/${_id}`} className="block">
        <div className="relative h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.classList.add('bg-gradient-to-br', 'from-primary-400', 'to-primary-600');
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
              <span className="text-white text-4xl font-bold opacity-50">
                {title.charAt(0)}
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <Link to={`/article/${_id}`}>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {title}
          </h3>
        </Link>

        {/* Excerpt */}
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
          {excerpt}
        </p>

        {/* Meta Information */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500 mb-4">
          <div className="flex items-center space-x-3">
            {/* Author */}
            <div className="flex items-center space-x-1">
              <User className="w-4 h-4" />
              <span>{author || 'Unknown'}</span>
            </div>

            {/* Date */}
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <Link
            to={`/article/${_id}`}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-md transition-colors"
          >
            Read More
          </Link>

          {isOptimized && (
            <Link
              to={`/article/${_id}/compare`}
              className="inline-flex items-center justify-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-md transition-colors"
              title="Compare versions"
            >
              <Sparkles className="w-4 h-4" />
            </Link>
          )}

          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-md transition-colors"
              title="View original"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
