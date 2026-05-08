import { Outlet } from 'react-router-dom';
import DashboardSidebar from '../dashboardComponents/SideBar';
import ScrollToTop from '../services/ScrollToTop';

const DashLayout = () => {
    return (
        <div className="flex h-screen bg-light-100">
            <ScrollToTop />
            <DashboardSidebar />

            <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                <Outlet />
            </main>
        </div>
    );
};

export default DashLayout;