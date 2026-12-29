import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  fallbackTitle: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class FeatureErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.fallbackTitle}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="p-4 border-[1.5px] border-coral rounded-[var(--r-panel)] bg-sheet font-mono-data text-xs text-coral"
        >
          <p className="font-semibold">{this.props.fallbackTitle} unavailable</p>
          <p className="mt-1 text-ink-soft">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
