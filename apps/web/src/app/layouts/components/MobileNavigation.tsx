import { useState } from 'react';

import {
  Home,
  ShoppingBag,
  Package,
  UserRound,
  Menu,
  X,
  Heart,
  Bell,
  LogOut,
} from 'lucide-react';

import {
  NavLink,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import { useAuth } from '../../../features/auth/hooks/useAuth';

const NAV_ITEM_CLASS =
  'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1 transition-colors';

export default function MobileNavigation() {
  const { isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const navigationItems = [
    {
      label: 'Home',
      path: '/',
      icon: Home,
      end: true,
    },
    {
      label: 'Shop',
      path: '/#products',
      icon: ShoppingBag,
      end: true,
    },
    {
      label: 'Orders',
      path: isAuthenticated ? '/orders' : '/login',
      icon: Package,
      end: false,
    },
    {
      label: 'Profile',
      path: isAuthenticated ? '/profile' : '/login',
      icon: UserRound,
      end: false,
    },
  ];

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
          />

          <div className="fixed inset-x-0 bottom-20 z-50 mx-3 rounded-3xl border border-neutral-100 bg-white p-5 shadow-xl md:hidden">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                Menu
              </h2>

              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setMenuOpen(false)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-2">
              {/* <Link
                to="/cart"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl p-3 hover:bg-neutral-100"
              >
                <ShoppingBag size={20} />
                Giỏ hàng
              </Link> */}

              {/* <Link
                to="/portfolio"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl p-3 hover:bg-neutral-100"
              >
                <UserRound size={20} />
                Portfolio
              </Link> */}

              <button
                type="button"
                disabled
                className="flex w-full items-center gap-3 rounded-xl p-3 text-neutral-400"
              >
                <Heart size={20} />
                Yêu thích
              </button>

              <button
                type="button"
                disabled
                className="flex w-full items-center gap-3 rounded-xl p-3 text-neutral-400"
              >
                <Bell size={20} />
                Thông báo
              </button>

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-red-600 hover:bg-red-50"
                >
                  <LogOut size={20} />
                  Đăng xuất
                </button>
              )}
            </div>
          </div>
        </>
      )}

      <nav
        aria-label="Điều hướng mobile"
        className="fixed inset-x-0 bottom-0 z-50 flex items-center border-t border-neutral-100 bg-white px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
      >
        {navigationItems.map(item => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => {
                const active =
                  item.label === 'Shop'
                    ? location.pathname === '/' &&
                      location.hash === '#products'
                    : item.label === 'Home'
                      ? isActive && !location.hash
                      : isActive && isAuthenticated;

                return `${NAV_ITEM_CLASS} ${
                  active
                    ? 'text-black'
                    : 'text-neutral-400'
                }`;
              }}
            >
              <Icon size={21} strokeWidth={1.8} />

              <span className="text-[10px] font-medium">
                {item.label}
              </span>
            </NavLink>
          );
        })}

        <button
          type="button"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(previous => !previous)}
          className={`${NAV_ITEM_CLASS} ${
            menuOpen
              ? 'text-black'
              : 'text-neutral-400'
          }`}
        >
          {menuOpen ? (
            <X size={21} />
          ) : (
            <Menu size={21} />
          )}

          <span className="text-[10px] font-medium">
            Menu
          </span>
        </button>
      </nav>
    </>
  );
}