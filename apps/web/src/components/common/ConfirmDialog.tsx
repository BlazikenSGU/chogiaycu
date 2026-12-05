
import type { ReactNode } from 'react';

import {
    AlertTriangle,
    Info,
    Loader2,
} from 'lucide-react';

import Modal from './Modal';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description?: string;
    children?: ReactNode;
    confirmText?: string;
    cancelText?: string;
    variant?: 'default' | 'danger';
    loading?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export default function ConfirmDialog({
    open,
    title,
    description,
    children,
    confirmText = 'Xác nhận',
    cancelText = 'Quay lại',
    variant = 'default',
    loading = false,
    onConfirm,
    onClose,
}: ConfirmDialogProps) {
    const isDanger = variant === 'danger';

    const Icon = isDanger
        ? AlertTriangle
        : Info;

    function handleClose() {
        if (!loading) {
            onClose();
        }
    }

    return (
        <Modal
            open={open}
            title={title}
            onClose={handleClose}
            className="max-w-md"
        >
            <div className="space-y-5">
                <div className="flex items-start gap-3">
                    <div
                        className={`flex size-11 shrink-0
                            items-center justify-center
                            rounded-full ${
                            isDanger
                                ? 'bg-red-50 text-red-600'
                                : 'bg-blue-50 text-blue-600'
                        }`}
                    >
                        <Icon size={22} />
                    </div>

                    {description && (
                        <p className="pt-1 text-sm leading-relaxed text-gray-600">
                            {description}
                        </p>
                    )}
                </div>

                {children}

                <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleClose}
                        className="min-h-11 cursor-pointer rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className={`flex min-h-11 cursor-pointer
                            items-center justify-center gap-2
                            rounded-xl px-4 py-2.5 text-sm
                            font-medium text-white transition
                            disabled:cursor-not-allowed
                            disabled:opacity-50 ${
                            isDanger
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-black hover:bg-neutral-800'
                        }`}
                    >
                        {loading && (
                            <Loader2
                                size={16}
                                className="animate-spin"
                            />
                        )}

                        {loading
                            ? 'Đang xử lý...'
                            : confirmText}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
