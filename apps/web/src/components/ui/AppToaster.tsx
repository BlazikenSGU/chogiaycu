import toast, { Toaster, ToastBar, useToasterStore } from 'react-hot-toast';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { TOAST_CONFIG } from '../../config/toast.config';

export default function AppToaster() {
    const popoverRef = useRef<HTMLDivElement>(null);
    const { toasts } = useToasterStore();

    useEffect(() => {
        const visibleToasts = toasts.filter((item) => item.visible);

        if (visibleToasts.length <= TOAST_CONFIG.maxVisible) return;

        const excessToasts = [...visibleToasts].sort((a, b) => b.createdAt - a.createdAt).slice(TOAST_CONFIG.maxVisible);

        excessToasts.forEach((item) => {
            toast.remove(item.id);
        });
    },[toasts]);

    const hasVisibleToast = toasts.some((toast) => toast.visible);

    useEffect(() => {
        const element = popoverRef.current;

        if (!element) return;

        if (element.matches(':popover-open')) {
            element.hidePopover();
        }

        if (hasVisibleToast) {
            element.showPopover();
        }
    }, [hasVisibleToast, toasts]);

    return (
        <div
            ref={popoverRef}
            popover="manual"
            className="
            pointer-events-none
            fixed inset-0 m-0
            h-full w-full
            max-h-none max-w-none
            overflow-visible
            border-0 bg-transparent p-0
        "
        >
            <Toaster
                position="top-center"
                reverseOrder={false}
                gutter={12}
                containerStyle={{
                    top: 24,
                    right: 16,
                    left: 16,
                    zIndex: 99999,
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
                        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                    },

                    success: {
                        duration: TOAST_CONFIG.duration.success,
                        style: {
                            border: '1px solid #16a34a',
                        },
                        iconTheme: {
                            primary: '#16a34a',
                            secondary: '#ffffff',
                        },
                    },

                    error: {
                        duration: TOAST_CONFIG.duration.error,
                        style: {
                            border: '1px solid #dc2626',
                        },
                        iconTheme: {
                            primary: '#dc2626',
                            secondary: '#ffffff',
                        },
                    },

                    loading: {
                        duration: TOAST_CONFIG.duration.loading,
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
                {(t) => (
                    <ToastBar toast={t}>
                        {({ icon, message }) => (
                            <>
                                {icon}

                                {message}

                                {t.type !== 'loading' && (
                                    <button
                                        type="button"
                                        onClick={() => toast.dismiss(t.id)}
                                        title="Đóng thông báo"
                                        aria-label="Đóng thông báo"
                                        className="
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
            </Toaster>
        </div>
    );
}