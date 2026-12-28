import React from 'react';
import { AlertOctagon, RefreshCw, Home, ShieldAlert } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, showDetails: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[Synapse ErrorBoundary Caught]', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8F7] flex items-center justify-center p-6 text-center select-none">
          <div className="max-w-lg w-full bg-white p-8 rounded-[20px] border border-[#E2E8E5] shadow-card relative overflow-hidden">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#eef5f0] border border-[#d8e9de] flex items-center justify-center text-[#1B4332]">
              <AlertOctagon className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-[#111827] mb-2 tracking-tight">
              Display Module Interrupted
            </h3>

            <p className="text-sm text-[#6B7280] mb-6 leading-relaxed">
              An unexpected interface error occurred. You can reload the page or return to the dashboard.
            </p>

            {this.state.error && (
              <div className="mb-6 text-left">
                <button
                  type="button"
                  onClick={() => this.setState((prev) => ({ showDetails: !prev.showDetails }))}
                  className="text-xs font-mono text-[#1B4332] hover:text-[#2D4A3E] underline flex items-center space-x-1 mb-2"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{this.state.showDetails ? 'Hide Diagnostic Trace' : 'View Diagnostic Details'}</span>
                </button>
                {this.state.showDetails && (
                  <pre className="p-3 rounded-xl bg-[#F6F8F7] border border-[#E2E8E5] text-[11px] text-rose-700 font-mono overflow-x-auto max-h-40 whitespace-pre-wrap">
                    {this.state.error?.toString()}
                    {'\n'}
                    {this.state.error?.stack}
                  </pre>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#2D4A3E] text-white font-semibold text-xs shadow-sm transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Interface</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F6F8F7] border border-[#E2E8E5] text-[#111827] font-semibold text-xs transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
