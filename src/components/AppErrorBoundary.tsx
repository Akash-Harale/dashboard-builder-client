import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled application error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-crash">
          <h1>Something went wrong</h1>
          <p>Please refresh the page. Your last saved dashboard is safe on the server.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
