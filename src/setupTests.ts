import "@testing-library/jest-dom/vitest";

// jsdom has no layout engine, so recharts' ResponsiveContainer (which relies
// on ResizeObserver + element dimensions) never reports a usable size and
// renders nothing. Polyfill both so chart components actually mount in tests.
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// @ts-expect-error - jsdom doesn't implement ResizeObserver
global.ResizeObserver = ResizeObserverMock;

Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
  configurable: true,
  value: 400,
});
Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
  configurable: true,
  value: 300,
});

HTMLElement.prototype.getBoundingClientRect = () =>
  ({
    width: 400,
    height: 300,
    top: 0,
    left: 0,
    bottom: 300,
    right: 400,
    x: 0,
    y: 0,
    toJSON() {},
  }) as DOMRect;


