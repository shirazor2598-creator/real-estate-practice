/**
 * Opens the browser's print dialog showing only the project spec sheet
 * (SpecSheet.tsx), where "Save as PDF" is available.
 * The `printing-spec` class tells the print CSS in index.css to hide everything else.
 */
export function printSpecSheet() {
  const root = document.documentElement
  root.classList.add('printing-spec')
  window.addEventListener('afterprint', () => root.classList.remove('printing-spec'), { once: true })
  window.print()
}
