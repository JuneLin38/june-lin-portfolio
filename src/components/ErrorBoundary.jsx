import { Component } from 'react';
import { sectionsData } from '../data';
import './styles/ErrorBoundary.css';

/**
 * Last-resort fallback for a render crash.
 *
 * The only class component in the project — React has no hook equivalent for
 * error boundaries.
 */
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const { error } = sectionsData;

    return (
      <div className="error-boundary" role="alert">
        <h2 className="error-boundary-title">{error.title}</h2>
        <p className="error-boundary-message">{error.message}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {error.reloadLabel}
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
