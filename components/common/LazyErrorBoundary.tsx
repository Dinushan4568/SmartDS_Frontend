'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

function DefaultFallback({
  message,
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 px-6 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 text-center">
      <AlertTriangle className="w-6 h-6 text-amber-500" />
      <div>
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
          {t('common.failedToLoadSection')}
        </p>
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
          {message || t('common.renderingError')}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        {t('common.tryAgain')}
      </button>
    </div>
  );
}

/**
 * Error boundary for `next/dynamic` lazy-loaded components.
 * Renders a friendly error message and retry option when a
 * dynamic import fails (e.g. network error, chunk load failure).
 */
export class LazyErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[LazyErrorBoundary]', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <DefaultFallback
          message={this.state.error?.message}
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}
