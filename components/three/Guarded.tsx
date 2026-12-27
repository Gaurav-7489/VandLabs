"use client";

import { Component, type ReactNode } from "react";

/**
 * Around every scene: one that can't be downloaded or drawn must not take its page with it. What stands in for it
 * is shown instead, the same as in a browser without WebGL.
 */
export class Guarded extends Component<{ children: ReactNode; instead?: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.failed ? (this.props.instead ?? null) : this.props.children; }
}
