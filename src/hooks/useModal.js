import { useEffect, useRef } from 'react'

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Modal behaviour for dialogs and drawers while `open`: Escape closes, the page
// behind does not scroll, Tab stays inside `containerRef`, and focus goes back to
// whatever had it before the modal opened.
export function useModal(open, onClose, containerRef) {
	const onCloseRef = useRef(onClose)
	onCloseRef.current = onClose

	useEffect(() => {
		if (!open) return
		const previousFocus = document.activeElement
		const previousOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'

		const focusables = () => [...(containerRef.current?.querySelectorAll(FOCUSABLE) ?? [])]
		// Start on the first control, or the container itself
		const first = focusables()[0]
		if (first) first.focus()
		else containerRef.current?.focus()

		const onKeyDown = (event) => {
			if (event.key === 'Escape') {
				event.stopPropagation()
				onCloseRef.current?.()
				return
			}
			if (event.key !== 'Tab') return
			const items = focusables()
			if (items.length === 0) {
				event.preventDefault()
				return
			}
			const head = items[0]
			const tail = items[items.length - 1]
			if (event.shiftKey && (document.activeElement === head || !containerRef.current?.contains(document.activeElement))) {
				event.preventDefault()
				tail.focus()
			} else if (!event.shiftKey && document.activeElement === tail) {
				event.preventDefault()
				head.focus()
			}
		}
		document.addEventListener('keydown', onKeyDown)

		return () => {
			document.removeEventListener('keydown', onKeyDown)
			document.body.style.overflow = previousOverflow
			if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
		}
	}, [open, containerRef])
}
