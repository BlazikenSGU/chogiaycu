export const TOAST_CONFIG = {
    maxVisible: 4,

    duration: {
        default: 3000,
        success: 3000,
        error: 4000,
        warning: 4000,
        info: 3000,
        loading: Infinity,
    },
} as const;