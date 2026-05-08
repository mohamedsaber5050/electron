// src/components/profile/ProfileSidebar.jsx
import {
    FaUser, FaHistory, FaHeart, FaLock, FaSignOutAlt, FaPhone, FaMapMarkerAlt
} from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { logout } from '../../store/slices/authSlice';
import { useDispatch } from 'react-redux';

const ProfileSidebar = ({ user }) => {
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const activeTab = searchParams.get('tab') || 'personal';
    const [isScrolled, setIsScrolled] = useState(false);
    const navigate = useNavigate()
    const dispatch = useDispatch()
    // Handle scroll for mobile nav shadow
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Handle logout
    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
    };

    const tabs = [
        { id: 'personal', label: 'المعلومات', icon: <FaUser className="text-sm" /> },
        { id: 'phones', label: 'الهاتف', icon: <FaPhone className="text-sm" /> },
        { id: 'addresses', label: 'العناوين', icon: <FaMapMarkerAlt className="text-sm" /> },
        { id: 'orders', label: 'الطلبات', icon: <FaHistory className="text-sm" /> },
        { id: 'wishlist', label: 'المفضلة', icon: <FaHeart className="text-sm" /> },
        { id: 'security', label: 'الأمان', icon: <FaLock className="text-sm" /> },
    ];

    return (
        <>
            {/* Mobile Navigation (Sticky Top) */}
            <div className={`md:hidden sticky top-0 z-10 bg-white transition-shadow ${isScrolled ? 'shadow-md' : ''}`}>
                <div className="flex overflow-x-auto py-3 px-2 hide-scrollbar">
                    {tabs.map((tab) => (
                        <Link
                            key={tab.id}
                            to={`/profile?tab=${tab.id}`}
                            className={`flex-shrink-0 mx-1 px-3 py-2 rounded-lg flex flex-col items-center justify-center min-w-[70px] ${activeTab === tab.id
                                ? 'bg-primary-50 text-primary-700 font-medium'
                                : 'text-light-700 hover:bg-gray-50'
                                }`}
                        >
                            <span className="mb-1">{tab.icon}</span>
                            <span className="text-xs">{tab.label}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:block w-full md:w-64">
                <div className="bg-white rounded-lg shadow-sm overflow-hidden sticky top-4">
                    <div className="p-6 text-center border-b border-light-200">
                        <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden bg-gray-100">
                            <div className="flex items-center justify-center h-full text-3xl text-light-400">
                                <FaUser />
                            </div>
                        </div>
                        <h3 className="font-bold text-lg text-light-700">{user?.firstName} {user?.lastName}</h3>
                        <p className="text-sm text-light-600">{user?.email}</p>
                    </div>

                    <nav className="space-y-1 p-4">
                        {tabs.map((tab) => (
                            <Link
                                key={tab.id}
                                to={`/profile?tab=${tab.id}`}
                                className={`w-full text-right px-4 py-3 rounded-lg flex items-center gap-2 ${activeTab === tab.id
                                    ? 'font-medium bg-primary-50 text-primary-700'
                                    : 'bg-transparent text-light-700 hover:bg-gray-50'
                                    }`}
                            >
                                {tab.icon}
                                <span>{tab.label}</span>
                            </Link>
                        ))}

                        <button
                            onClick={handleLogout}
                            className="w-full text-right px-4 py-3 rounded-lg flex items-center gap-2 hover:bg-danger-50 text-danger-600"
                        >
                            <FaSignOutAlt />
                            <span>تسجيل الخروج</span>
                        </button>
                    </nav>
                </div>
            </div>
        </>
    );
};

export default ProfileSidebar;