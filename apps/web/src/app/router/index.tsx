import {
    createBrowserRouter,
    RouterProvider,
} from 'react-router-dom';
import { adminRoutes } from './AdminRoutes';
import { publicRoutes } from './PublicRoutes';
import ProtectedRoute from './ProtectedRoute';
import ProfilePage from '../../features/customer/pages/ProfilePage';
import { useEffect } from 'react';
import { updatePageTitle } from '../utils/pageTitle';
import CartPage from '../../features/cart/pages/CartPage';
import CheckoutPage from '../../features/checkout/pages/CheckoutPage';
import BankTransferPage from '../../features/payment/pages/BankTransferPage';
import OrderSuccessPage from '../../features/payment/pages/OrderSuccessPage';
import PaymentExpiredPage from '../../features/payment/pages/PaymentExpiredPage';

const router = createBrowserRouter([
    ...publicRoutes,
    ...adminRoutes,
    {
        element: <ProtectedRoute />,
        children: [
            {
                path: '/profile',
                element: <ProfilePage />
            },
            {
                path: '/cart',
                element: <CartPage />
            },
            {
                path: '/checkout',
                element: <CheckoutPage />,
            },
            {
                path: '/payment/:orderId',
                element: <BankTransferPage />,
            },
            {
                path: '/payment/:orderId/expired',
                element: <PaymentExpiredPage />,
            },
            {
                path: '/orders/:orderId/success',
                element: <OrderSuccessPage />,
            },
        ],
    },
    {
        path: '*',
        element: <div>404 - Không tìm thấy trang</div>,
    },
]);

export default function AppRouter() {
    useEffect(() => {
        updatePageTitle(router.state.location.pathname);

        const unsubcribe = router.subscribe((state) => {
            updatePageTitle(state.location.pathname);
        });

        return unsubcribe;
    }, []);

    return <RouterProvider router={router} />
}