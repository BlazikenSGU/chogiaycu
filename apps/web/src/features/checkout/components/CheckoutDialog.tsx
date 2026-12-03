import {
    useEffect,
    useRef,
} from 'react';

import type {
    ReactNode,
} from 'react';

import {
    X,
} from 'lucide-react';

interface Props {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
}

export default function CheckoutDialog({
    open,
    title,
    onClose,
    children,
    footer,
}: Props) {
    const ref =
        useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    return (
        <dialog
            ref={ref}
            aria-label={title}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            className="
                fixed inset-0 m-0
                h-dvh max-h-dvh
                w-full max-w-full
                overflow-hidden bg-white
                text-neutral-900
                backdrop:bg-black/40
                sm:m-auto sm:h-auto
                sm:max-h-[85dvh]
                sm:max-w-lg
                sm:rounded-3xl
            "
        >
            <div className="flex h-full max-h-[inherit] flex-col">
                <header className="flex items-center justify-between border-b border-neutral-100 px-5 py-5">
                    <h2 className="text-lg font-bold">
                        {title}
                    </h2>

                    <button
                        type="button"
                        aria-label="Đóng"
                        onClick={onClose}
                        className="rounded-full bg-neutral-100 p-2"
                    >
                        <X size={20} />
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto p-5">
                    {children}
                </div>

                {footer && (
                    <footer className="border-t border-neutral-100 p-5">
                        {footer}
                    </footer>
                )}
            </div>
        </dialog>
    );
}