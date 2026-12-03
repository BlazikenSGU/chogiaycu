import {
    useEffect,
    useState,
} from 'react';

export function usePaymentCountdown(
    expiresAt?: string | null,
    serverTime?: string,
    receivedAt?: number,
) {
    const [now, setNow] =
        useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(
            () => setNow(Date.now()),
            1000,
        );

        return () =>
            window.clearInterval(timer);
    }, []);

    const serverOffset =
        serverTime && receivedAt
            ? new Date(serverTime).getTime() - receivedAt
            : 0;

    const remainingMs = expiresAt
        ? Math.max(
            0,
            new Date(expiresAt).getTime() -
                (now + serverOffset),
        )
        : 0;

    const remainingSeconds =
        Math.ceil(remainingMs / 1000);

    const minutes =
        Math.floor(remainingSeconds / 60);

    const seconds =
        remainingSeconds % 60;

    const formatted =
        `${String(minutes).padStart(2, '0')}:` +
        `${String(seconds).padStart(2, '0')}`;

    return {
        remainingSeconds,
        formatted,
        isExpired:
            Boolean(expiresAt) &&
            remainingSeconds === 0,
    };
}