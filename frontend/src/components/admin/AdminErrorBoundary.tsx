import { Component } from "react"
import type { ReactNode } from "react"
import { AlertTriangle, RotateCcw, RefreshCw } from "lucide-react"

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

/**
 * Guards the admin content area. A crashing page (e.g. a section editor
 * choking on an unexpected draft shape) used to unmount the WHOLE app -
 * white screen, dead Back button. This boundary swaps just the content
 * for a recoverable error card; the sidebar keeps working.
 */
export class AdminErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Admin page crashed:", error, info.componentStack)
  }

  reset = () => this.setState({ error: null })

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-stone-900 p-6 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
            <AlertTriangle className="h-6 w-6 text-red-400" />
          </div>
          <h2 className="mt-4 font-serif text-lg font-light text-stone-100">
            Something broke on this screen
          </h2>
          <p className="mt-2 text-xs text-stone-400">
            The page hit an unexpected error. Your data is not affected —
            retry, or reload the admin panel.
          </p>
          <p className="mt-3 rounded-lg bg-stone-950/60 p-2.5 text-left font-mono text-[0.6875rem] break-words text-red-300">
            {error.message}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.reset}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-800 bg-stone-950/60 px-4 py-2 text-xs font-medium text-stone-300 transition hover:border-stone-700 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-stone-950 transition hover:bg-amber-400"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reload Admin
            </button>
          </div>
        </div>
      </div>
    )
  }
}

export default AdminErrorBoundary
