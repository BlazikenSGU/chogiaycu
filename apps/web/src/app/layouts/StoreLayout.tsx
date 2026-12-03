import { Outlet } from 'react-router-dom';

import MobileNavigation from './components/MobileNavigation';

export default function StoreLayout() {
  return (
    <div className="min-h-screen bg-white">
      <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <Outlet />
      </div>

      <MobileNavigation />
    </div>
  );
}