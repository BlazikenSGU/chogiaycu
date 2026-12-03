import toast, {
    Toaster,
    ToastBar,
    useToasterStore,
} from 'react-hot-toast';

import { X } from 'lucide-react';

import {
    useEffect,
    useState,
} from 'react';

import { createPortal } from 'react-dom';

import { TOAST_CONFIG } from '../../config/toast.config';

function getToastContainer(): HTMLElement {
    const dialogs =
        document.querySelectorAll<HTMLDialogElement>(
            'dialog:modal',
        );

    return dialogs[dialogs.length - 1]
        ?? document.body;
}

export default function AppToaster() {
    const { toasts } = useToasterStore();

    const [portalContainer, setPortalContainer] =
        useState<HTMLElement>(getToastContainer);

    // Đồng bộ container khi modal mở hoặc đóng.
    useEffect(() => {
        function syncContainer() {
            const container = getToastContainer();

            setPortalContainer(previous =>
                previous === container
                    ? previous
                    : container,
            );
        }

        const observer = new MutationObserver(
            syncContainer,
        );

        observer.observe(document.body, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['open'],
        });

        syncContainer();

        return () => {
            observer.disconnect();
        };
    }, []);

    // Giới hạn số lượng toast hiển thị.
    useEffect(() => {
        const visibleToasts = toasts.filter(
            item => item.visible,
        );

        if (
            visibleToasts.length <=
            TOAST_CONFIG.maxVisible
        ) {
            return;
        }

        const excessToasts = [...visibleToasts]
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(TOAST_CONFIG.maxVisible);

        excessToasts.forEach(item => {
            toast.remove(item.id);
        });
    }, [toasts]);

    return createPortal(
        <Toaster
            position="top-center"
            reverseOrder={false}
            gutter={12}
            containerStyle={{
                position: 'fixed',
                top: 24,
                right: 16,
                bottom: 16,
                left: 16,
                zIndex: 99999,
                pointerEvents: 'none',
            }}
            toastOptions={{
                duration: TOAST_CONFIG.duration.default,

                style: {
                    background: '#ffffff',
                    color: '#111827',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    fontFamily: 'inherit',
                    maxWidth: '380px',
                    boxShadow:
                        '0 4px 16px rgba(0,0,0,0.08)',
                    pointerEvents: 'auto',
                },

                success: {
                    duration:
                        TOAST_CONFIG.duration.success,

                    style: {
                        border: '1px solid #16a34a',
                    },

                    iconTheme: {
                        primary: '#16a34a',
                        secondary: '#ffffff',
                    },
                },

                error: {
                    duration:
                        TOAST_CONFIG.duration.error,

                    style: {
                        border: '1px solid #dc2626',
                    },

                    iconTheme: {
                        primary: '#dc2626',
                        secondary: '#ffffff',
                    },
                },

                loading: {
                    duration:
                        TOAST_CONFIG.duration.loading,

                    style: {
                        border: '1px solid #64748b',
                    },

                    iconTheme: {
                        primary: '#64748b',
                        secondary: '#e2e8f0',
                    },
                },
            }}
        >
            {t => (
                <ToastBar toast={t}>
                    {({ icon, message }) => (
                        <>
                            {icon}

                            {message}

                            {t.type !== 'loading' && (
                                <button
                                    type="button"
                                    title="Đóng thông báo"
                                    aria-label="Đóng thông báo"
                                    onClick={event => {
                                        event.stopPropagation();
                                        toast.dismiss(t.id);
                                    }}
                                    className="
                                        pointer-events-auto
                                        ml-1 shrink-0
                                        cursor-pointer
                                        rounded-md p-1
                                        text-gray-400
                                        transition-colors
                                        hover:bg-gray-100
                                        hover:text-gray-800
                                    "
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </>
                    )}
                </ToastBar>
            )}
        </Toaster>,
        portalContainer,
    );
}