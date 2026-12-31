import { Component, type ErrorInfo, type ReactNode } from 'react';

const STORAGE_KEY = 'retroxi.draft.v1';

export interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('RetroXI crashed unexpectedly:', error, info);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleClearAndReload = (): void => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted browsing modes.
    }
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-7 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
          <div
            aria-hidden="true"
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 font-display text-xl font-extrabold text-amber-300"
          >
            XI
          </div>
          <h1 className="font-display mt-4 text-2xl font-extrabold tracking-wide text-white uppercase">
            Something Went Wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            RetroXI hit an unexpected rendering error. Reload the page or clear
            your locally saved draft to start fresh.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={this.handleReload}
              className="cursor-pointer rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
            >
              Reload App
            </button>
            <button
              type="button"
              onClick={this.handleClearAndReload}
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              Clear Draft &amp; Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
