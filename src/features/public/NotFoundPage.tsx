import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { SeoHead } from '../../components/layout/SeoHead';

export const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-[1200px] px-6 py-24 text-center">
    <SeoHead title="Page Not Found — Dr. Jerry R. Etiang" description="Requested route was not found." noindex />
    <p className="text-xs font-mono text-slate-500">404</p>
    <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-slate-900">
      Page not found
    </h1>
    <p className="mt-3 text-sm text-slate-600 max-w-md mx-auto">
      The requested page is unavailable or has not been published publicly.
    </p>
    <div className="mt-6 flex justify-center gap-3">
      <Link to="/">
        <Button>Return Home</Button>
      </Link>
      <Link to="/work">
        <Button variant="outline">Browse Work</Button>
      </Link>
    </div>
  </div>
);

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <p className="text-xs font-mono text-red-700">500</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            An unexpected rendering error occurred. Reload the page or return to the home directory.
          </p>
          <div className="mt-6">
            <Button onClick={() => window.location.assign('/')}>Reload Application</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
