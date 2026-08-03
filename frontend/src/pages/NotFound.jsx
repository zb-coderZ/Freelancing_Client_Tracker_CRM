import { Link } from 'react-router-dom';
import { CompassIcon } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-navy-950 px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-500/10">
        <CompassIcon className="h-8 w-8 text-brand-600 dark:text-brand-400" />
      </div>
      <h1 className="text-5xl font-extrabold text-gray-900 dark:text-gray-100">404</h1>
      <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
        This page doesn't exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn-primary mt-6">
        Back to Dashboard
      </Link>
    </div>
  );
}
