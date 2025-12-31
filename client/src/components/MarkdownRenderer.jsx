/**
 * MarkdownRenderer Component
 * 
 * Renders markdown content with syntax highlighting for code blocks.
 * Supports GitHub-flavored markdown and customizable styling.
 */

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useDarkMode } from '../contexts/DarkModeContext';

export default function MarkdownRenderer({ content }) {
  const { isDarkMode } = useDarkMode();

  return (
    <div className="prose prose-lg dark:prose-dark max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Custom code block rendering with syntax highlighting
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
              <SyntaxHighlighter
                style={isDarkMode ? vscDarkPlus : vs}
                language={match[1]}
                PreTag="div"
                className="rounded-md"
                {...props}
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            ) : (
              <code
                className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm"
                {...props}
              >
                {children}
              </code>
            );
          },
          // Custom link rendering
          a({ node, children, href, ...props }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 dark:text-primary-400 hover:underline"
                {...props}
              >
                {children}
              </a>
            );
          },
          // Custom heading rendering with better spacing
          h1({ node, children, ...props }) {
            return (
              <h1
                className="text-4xl font-bold text-gray-900 dark:text-white mt-8 mb-4"
                {...props}
              >
                {children}
              </h1>
            );
          },
          h2({ node, children, ...props }) {
            return (
              <h2
                className="text-3xl font-bold text-gray-900 dark:text-white mt-6 mb-3"
                {...props}
              >
                {children}
              </h2>
            );
          },
          h3({ node, children, ...props }) {
            return (
              <h3
                className="text-2xl font-semibold text-gray-900 dark:text-white mt-5 mb-2"
                {...props}
              >
                {children}
              </h3>
            );
          },
          // Custom paragraph rendering
          p({ node, children, ...props }) {
            return (
              <p
                className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4"
                {...props}
              >
                {children}
              </p>
            );
          },
          // Custom list rendering
          ul({ node, children, ...props }) {
            return (
              <ul
                className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 mb-4"
                {...props}
              >
                {children}
              </ul>
            );
          },
          ol({ node, children, ...props }) {
            return (
              <ol
                className="list-decimal list-inside space-y-2 text-gray-700 dark:text-gray-300 mb-4"
                {...props}
              >
                {children}
              </ol>
            );
          },
          // Custom blockquote rendering
          blockquote({ node, children, ...props }) {
            return (
              <blockquote
                className="border-l-4 border-primary-500 pl-4 py-2 italic text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-r my-4"
                {...props}
              >
                {children}
              </blockquote>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
