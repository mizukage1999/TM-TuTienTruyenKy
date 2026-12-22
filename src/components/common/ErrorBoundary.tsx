import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  override state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid h-full place-items-center p-6" role="alert">
        <div className="panel max-w-md p-8 text-center">
          <h1 className="text-xl font-bold text-gold-2">Trận pháp gặp trục trặc</h1>
          <p className="my-4 text-sm text-mist">{this.state.error.message}</p>
          <button className="btn btn-gold" onClick={() => window.location.assign('/')}>
            Về Đại Sảnh
          </button>
        </div>
      </div>
    );
  }
}
