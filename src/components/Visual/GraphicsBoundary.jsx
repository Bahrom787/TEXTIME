import { Component } from 'react'

// Decorative WebGL must never take the page down: if the GPU refuses a context or a shader
// fails at runtime, this renders nothing and the CSS look underneath stays.
class GraphicsBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) console.warn('[graphics] effect disabled:', error)
    this.props.onError?.(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default GraphicsBoundary
