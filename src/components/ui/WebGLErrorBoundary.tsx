import { Component, type ErrorInfo, type ReactNode } from 'react';
import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS } from '../../data/portfolioData';

interface State {
  hasError: boolean;
}

/**
 * Graceful fallback when WebGL is disabled, unsupported, or crashes unexpectedly.
 */
export default class WebGLErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully by presenting accessible HTML fallback
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen overflow-y-auto bg-gradient-to-b from-[#b9cefa] via-[#e2d4f8] to-[#f7e4f8] p-6 sm:p-10 text-[#332c5c]">
        <div className="mx-auto max-w-3xl glass-panel rounded-3xl p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6e61a8]">
              Accessible Portfolio View
            </p>
            <h1 className="font-display text-3xl font-semibold mt-1">{PROFILE.name}</h1>
            <p className="mt-2 text-sm text-[#544b85]">{PROFILE.shortBio}</p>
            <p className="mt-2 text-xs text-[#6f64a0]">
              WebGL is unavailable on this device/browser, so the interactive 3D world switched to this lightweight view.
            </p>
          </div>
          <section>
            <h2 className="font-display text-xl font-semibold mb-2">Projects</h2>
            <ul className="space-y-2 text-sm">
              {PROJECTS.map((p) => (
                <li key={p.id} className="rounded-xl bg-white/60 p-3">
                  <strong>{p.title}</strong> — {p.tagline}
                </li>
              ))}
            </ul>
          </section>
          <section className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <h2 className="font-display text-lg font-semibold mb-2">Education</h2>
              {EDUCATION.map((e) => (
                <p key={e.id} className="mb-1">
                  <strong>{e.degree}</strong> · {e.institution}
                </p>
              ))}
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold mb-2">Experience</h2>
              {EXPERIENCE.map((e) => (
                <p key={e.id} className="mb-1">
                  <strong>{e.organization}</strong> · {e.role}
                </p>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }
}
