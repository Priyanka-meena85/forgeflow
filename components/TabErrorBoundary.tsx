"use client";

import { Component, type ReactNode } from "react";

/** Keeps one crashing dashboard section from taking down the whole console. */
export class TabErrorBoundary extends Component<{ resetKey: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Dashboard section crashed:", error);
  }

  componentDidUpdate(previous: { resetKey: string }) {
    if (previous.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="m-4 sm:m-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-bold text-rose-800">This section ran into a problem.</p>
        <p className="mt-1 text-xs text-rose-700">The rest of your workspace still works.</p>
        <button type="button" onClick={() => this.setState({ failed: false })} className="btn-primary-premium mt-4 px-4 py-2 text-xs">
          Try again
        </button>
      </div>
    );
  }
}
