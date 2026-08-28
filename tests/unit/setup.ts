import '@testing-library/jest-dom'

// Mock IntersectionObserver for framer-motion whileInView
class MockIntersectionObserver implements IntersectionObserver {
  root: Element | null = null
  rootMargin = ''
  thresholds: ReadonlyArray<number> = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] { return [] }
}
global.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver
window.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver

// Mock createPortal for jsdom (if needed) - no-op, real portal works
// Ensure document.body exists
if (!document.body) {
  document.appendChild(document.createElement('body'))
}
