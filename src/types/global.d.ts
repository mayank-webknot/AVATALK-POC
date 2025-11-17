/**
 * Global type definitions for React Native polyfills
 */

declare global {
  // Polyfill for structuredClone (not available in React Native)
  function structuredClone<T>(obj: T): T;
}

export {};

