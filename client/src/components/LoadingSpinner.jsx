/**
 * Loading Spinner Component
 * 
 * Displays a loading animation with optional text.
 */

export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-primary-200 dark:border-primary-900 rounded-full"></div>
        <div className="w-16 h-16 border-4 border-primary-600 dark:border-primary-400 rounded-full animate-spin border-t-transparent absolute top-0 left-0"></div>
      </div>
      {text && (
        <p className="mt-4 text-gray-600 dark:text-gray-400 text-sm font-medium">
          {text}
        </p>
      )}
    </div>
  );
}
