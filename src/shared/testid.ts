/**
 * Assigns data-testid only in non-production builds.
 * In production builds __INCLUDE_TEST_IDS__ is statically false so Vite removes this body.
 */
export function setTestId(element: Element, id: string): void {
  if (__INCLUDE_TEST_IDS__) {
    element.setAttribute('data-testid', id);
  }
}
