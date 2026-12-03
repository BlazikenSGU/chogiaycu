import toast from 'react-hot-toast';
import {
    AlertTriangle,
    Info,
} from 'lucide-react';

import { getApiErrorMessage } from './api-error';
import { TOAST_CONFIG } from '../config/toast.config';

function createToastId(
    type: string,
    message: string,
): string {
    return `${type}:${message.trim()}`;
}

export const notify = {
    success(message: string) {
        return toast.success(message, {
            id: createToastId('success', message),
            duration: TOAST_CONFIG.duration.success,
        });
    },

    error(message: string) {
        return toast.error(message, {
            id: createToastId('error', message),
            duration: TOAST_CONFIG.duration.error,
        });
    },

    warning(message: string) {
        return toast(message, {
            id: createToastId('warning', message),
            icon: (
                <AlertTriangle
                    size={20}
                    color="#d97706"
                />
            ),
            duration: TOAST_CONFIG.duration.warning,
            style: {
                border: '1px solid #d97706',
            },
        });
    },

    info(message: string) {
        return toast(message, {
            id: createToastId('info', message),
            icon: (
                <Info
                    size={20}
                    color="#2563eb"
                />
            ),
            duration: TOAST_CONFIG.duration.info,
            style: {
                border: '1px solid #2563eb',
            },
        });
    },

    loading(message: string, key?: string) {
        return toast.loading(message, {
            id: createToastId('loading', key ?? message),
            duration: TOAST_CONFIG.duration.loading,
        });
    },

    apiError(
        error: unknown,
        title = 'Thao tác thất bại',
    ) {
        const finalMessage =
            `${title}: ${getApiErrorMessage(error)}`;

        return toast.error(finalMessage, {
            id: createToastId('api-error', finalMessage),
        });
    },

    updateSuccess(id: string, message: string) {
        return toast.success(message, {
            id,
            duration: TOAST_CONFIG.duration.success,
        });
    },

    updateError(id: string, message: string) {
        return toast.error(message, {
            id,
            duration: TOAST_CONFIG.duration.error,
        });
    },

    dismiss(id?: string) {
        toast.dismiss(id);
    },
};