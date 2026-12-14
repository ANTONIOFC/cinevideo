import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => cleanup())

// jsdom não tem IntersectionObserver. Este falso guarda o callback para os
// testes dispararem a "visibilidade" à mão (globalThis.__lastIO).
class FakeIntersectionObserver {
  callback: IntersectionObserverCallback
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    ;(globalThis as any).__lastIO = this
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
  trigger(isIntersecting = true) {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
  }
}
;(globalThis as any).IntersectionObserver = FakeIntersectionObserver
