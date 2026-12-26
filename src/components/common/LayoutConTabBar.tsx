import { Outlet } from 'react-router-dom';
import TabBar from './TabBar';

export default function LayoutConTabBar() {
  return (
    <div className="pb-[calc(8rem+env(safe-area-inset-bottom))]">
      <Outlet />
      <TabBar />
    </div>
  );
}
