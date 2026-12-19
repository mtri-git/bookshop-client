import React, { useId, useRef } from 'react'
import ReactDOM from 'react-dom'
import { useDialog } from '../hooks/useDialog'
import { useModal } from '../hooks/useModal'
import Icon from './Icon'

export default function CustomDialog() {
	const { isOpenDialog, dialogData, setIsOpenDialog } = useDialog()
	const panelRef = useRef(null)
	const titleId = useId()

	const onClose = () => setIsOpenDialog(false)
	// Escape, scroll lock, focus trap and focus restore
	useModal(isOpenDialog, onClose, panelRef)

	// Nothing to render while closed (also keeps SSR away from document.body)
	if (!isOpenDialog) return null

	const onConfirm = () => {
		dialogData.onConfirm?.()
		onClose()
	}

	return ReactDOM.createPortal(
		<div
			className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose()
			}}>
			<div
				ref={panelRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby={titleId}
				tabIndex={-1}
				className="bg-white w-11/12 sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-2/5 max-w-xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden focus:outline-none">
				{/* Header */}
				<div className="relative bg-white px-6 py-4 border-b border-gray-200">
					<h2 id={titleId} className="text-lg font-bold text-gray-900 pr-8">
						{dialogData.title || 'Thông báo'}
					</h2>
					<button
						type="button"
						onClick={onClose}
						className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 rounded-lg p-1 hover:bg-gray-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
						aria-label="Đóng">
						<Icon name="x" className="w-5 h-5" />
					</button>
				</div>

				{/* Content */}
				<div className="px-6 py-5 max-h-[60vh] overflow-y-auto">
					<div className="text-gray-700">{dialogData.content}</div>
				</div>

				{/* Footer */}
				<div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
					{dialogData.showCancel && (
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300">
							{dialogData.cancelText || 'Hủy'}
						</button>
					)}
					<button
						type="button"
						onClick={onConfirm}
						className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-lg shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
						{dialogData.confirmText || 'OK'}
					</button>
				</div>
			</div>
		</div>,
		document.body
	)
}
