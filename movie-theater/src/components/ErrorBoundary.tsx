import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full text-center">
            <div className="bg-surface rounded-lg shadow-lg p-6 border border-border">
              <div className="text-danger text-6xl mb-4">⚠️</div>
              <h1 className="text-2xl font-bold text-text-primary mb-2">
                Đã xảy ra lỗi
              </h1>
              <p className="text-text-secondary mb-6">
                Ứng dụng gặp sự cố không mong muốn. Bạn có thể thử tải lại trang
                hoặc liên hệ hỗ trợ.
              </p>

              {import.meta.env.DEV && this.state.error && (
                <details className="text-left mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded text-sm">
                  <summary className="cursor-pointer font-semibold text-text-primary">
                    Chi tiết lỗi (Development)
                  </summary>
                  <pre className="mt-2 text-xs text-white overflow-auto">
                    {this.state.error.stack}
                  </pre>
                </details>
              )}

              <div className="flex gap-3 justify-center">
                <Button
                  onClick={this.handleRetry}
                  className="px-4 py-2 bg-primary text-on-primary rounded-lg hover:opacity-90 transition-opacity"
                >
                  Thử lại
                </Button>
                <Button
                  onClick={this.handleReload}
                  className="px-4 py-2 bg-surface border border-border text-text-primary rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  ↻ Tải lại trang
                </Button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
