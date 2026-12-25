import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Keyboard behaviour for the phone menu drawer (UX round 2, 25 Dec 2026).
 *
 * Before: opening the drawer left focus on the menu button behind the overlay, so the first Tab
 * went to the page under it, and Escape did nothing; a keyboard or switch user had to find the
 * overlay to close it. Now, as the WAI-ARIA dialog pattern asks: opening moves focus to the
 * drawer's first control, Escape closes it, and closing returns focus to the button that opened it.
 */
export function useDrawerKeyboard(
  open: boolean,
  close: () => void,
  drawerRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
) {
  // The caller's close may be a new function on every render; the effect must not re-run for it,
  // or each render would hand focus back to the trigger.
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  }, [close])

  useEffect(() => {
    if (!open) return undefined
    drawerRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    const trigger = triggerRef.current
    return () => {
      document.removeEventListener('keydown', onKey)
      trigger?.focus()
    }
  }, [open, drawerRef, triggerRef])
}
