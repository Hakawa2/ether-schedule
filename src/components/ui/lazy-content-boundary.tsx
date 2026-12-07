import { Component, type ReactNode } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export class LazyContentBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function LazyContentError({ message }: { message: string }) {
  return <div className="flex w-full max-w-md flex-col items-start gap-3">
    <Alert variant="destructive" role="alert"><AlertDescription>{message}</AlertDescription></Alert>
    <Button type="button" variant="outline" onClick={() => window.location.reload()}>Recarregar página</Button>
  </div>
}
