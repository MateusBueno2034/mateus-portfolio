import { Component, type ReactNode } from "react";

export class OptionalFeatureBoundary extends Component<{
  children: ReactNode;
  fallback: ReactNode;
}, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("Optional portfolio feature failed", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
