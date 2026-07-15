import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  widgetTitle: string;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
  message: string | null;
}

/**
 * Catches render-time exceptions thrown by a single widget (e.g. a chart
 * library choking on an unexpected shape that slipped past validation) so
 * one bad widget shows an inline error card instead of blanking the whole
 * dashboard.
 */
export default class WidgetErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: null };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : "Render error" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Widget "${this.props.widgetTitle}" crashed:`, error, info.componentStack);
  }

  componentDidUpdate(prevProps: Props) {
    // Clear the error boundary if the underlying data/widget identity changes
    // (e.g. user hit retry, which re-triggers a fetch upstream).
    if (this.state.hasError && prevProps.children !== this.props.children) {
      this.setState({ hasError: false, message: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="widget-error">
          <p className="widget-error__title">Something went wrong rendering this widget</p>
          <p className="widget-error__detail">{this.state.message}</p>
          {this.props.onRetry && (
            <button className="widget-error__retry" onClick={this.props.onRetry}>
              Retry
            </button>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
