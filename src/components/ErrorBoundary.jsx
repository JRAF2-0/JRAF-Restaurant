import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    if (typeof console !== 'undefined') {
      console.error('[JRAF] Render error:', error, info);
    }
  }

  handleReset = () => {
    this.setState({ error: null });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ink-900 p-6 text-white">
          <div className="max-w-md rounded-2xl bg-white/5 p-8 text-center ring-1 ring-white/10 backdrop-blur">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 ring-1 ring-accent/30">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="text-accent"
              >
                <path
                  d="M12 9v4m0 4h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">
              Menu temporarily unavailable
            </h1>
            <p className="mt-2 text-sm text-ink-200">
              Something went wrong on this kiosk. Please tap Restart, or wave a
              crew member for help.
            </p>
            <button
              onClick={this.handleReset}
              className="mt-6 w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition hover:bg-accent-dark"
            >
              Restart kiosk
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
