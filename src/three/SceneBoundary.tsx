import { Component, type ReactNode } from 'react';
import { hasWebGL2 } from './sceneHooks';

type Props = { children: ReactNode; fallback?: ReactNode };
type State = { failed: boolean };

/**
 * Wraps every lazy 3D scene. Without WebGL2 it renders the fallback straight
 * away (the scene — and the three.js chunk — is never loaded); if a scene
 * crashes later, it swaps to the fallback and keeps the rest of the page intact.
 */
export class SceneBoundary extends Component<Props, State> {
  state: State = { failed: !hasWebGL2() };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch() {
    /* Scene crashed — the fallback is already showing. */
  }

  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}
