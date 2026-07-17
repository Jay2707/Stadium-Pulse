import "@testing-library/jest-dom";

// jsdom doesn't implement scrollIntoView — polyfill it for components that use it.
if (typeof window !== "undefined") {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
}
