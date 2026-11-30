import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    FaHome,
    FaBox,
    FaList,
    FaTags,
    FaImages,
    FaTicketAlt,
    FaBars,
    FaTimes,
    FaUser,
    FaCog,
    FaSignOutAlt,
    FaTruck,
    FaFileAlt,
    FaInfoCircle,
    FaQuestionCircle,
    FaGlobe,
    FaHeadset,
    FaRobot
} from 'react-icons/fa';
import { FaCartShopping } from 'react-icons/fa6';
import { logout } from "./../store/slices/authSlice.js"
import { useDispatch, useSelector } from 'react-redux';

const DashboardSidebar = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate()
    const { role } = useSelector((state) => state.auth);
    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate("/")
    };

    // Navigation items
    const navItems = [
        { path: "/dashboard", name: "لوحة التحكم", icon: <FaHome className="text-lg" /> },
        { path: "/dashboard/users", name: "المستخدمين", icon: <FaUser className="text-lg" /> },
        { path: "/dashboard/orders", name: "الطلبات", icon: <FaCartShopping className="text-lg" /> },
        { path: "/dashboard/products", name: "المنتجات", icon: <FaBox className="text-lg" /> },
        { path: "/dashboard/categories", name: "الفئات", icon: <FaList className="text-lg" /> },
        { path: "/dashboard/brands", name: "العلامات التجارية", icon: <FaTags className="text-lg" /> },
        { path: "/dashboard/sliders", name: "البانرات", icon: <FaImages className="text-lg" /> },
        { path: "/dashboard/coupons", name: "كوبونات الخصم", icon: <FaTicketAlt className="text-lg" /> },
        { path: "/dashboard/delivery-methods", name: "طرق الشحن", icon: <FaTruck className="text-lg" /> },
        { path: "/dashboard/fixed-pages", name: "الصفحات الثابتة", icon: <FaFileAlt className="text-lg" /> },
        { path: "/dashboard/footer-data", name: "بيانات الموقع", icon: <FaGlobe  className="text-lg" /> },
        { path: "/dashboard/help-services", name: "خدمات لمساعدتك في التسوق", icon: <FaHeadset  className="text-lg" /> },
        ...(role === 'Admin'
            ? [{ path: "/dashboard/chatbot-settings", name: "إعدادات المساعد الذكي", icon: <FaRobot className="text-lg" /> }]
            : []),
    ];

    // Account items
    const accountItems = [
        { path: "/profile", name: "الملف الشخصي", icon: <FaUser className="text-lg" /> },
    ];

    return (
        <>
            {/* Mobile toggle button */}
            <button
                onClick={toggleSidebar}
                className="fixed top-4 start-4 z-50 bg-primary-500 text-white p-2 rounded-lg lg:hidden"
            >
                <FaBars className="text-xl" />
            </button>

            {/* Sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Sidebar */}
            <div
                className={`fixed top-0 start-0 h-screen w-64 bg-white shadow-xl z-50 transition-all duration-300 ease-in-out transform ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'
                    } lg:translate-x-0 lg:static lg:h-auto lg:w-auto`}
            >
                <div className="flex flex-col h-full">
                    {/* Sidebar header */}
                    <div className="flex items-center justify-between p-4 border-b border-light-200">
                        <div className="flex items-center space-x-3">
                            <div className="bg-primary-500 text-white w-10 h-10 rounded-lg flex items-center justify-center">
                                <span className="font-bold text-xl">م</span>
                            </div>
                            <div>
                                <h2 className="font-bold text-lg text-light-900">متجرك الإلكتروني</h2>
                                <p className="text-xs text-light-500">لوحة تحكم المدير</p>
                            </div>
                        </div>
                        <button
                            onClick={toggleSidebar}
                            className="lg:hidden text-light-500 hover:text-danger-500"
                        >
                            <FaTimes className="text-xl" />
                        </button>
                    </div>

                    {/* Navigation items */}
                    <div className="flex-1 overflow-y-auto py-4">
                        <div className="mb-6">
                            <h3 className="text-xs uppercase text-light-500 font-medium px-4 mb-2">القائمة الرئيسية</h3>
                            <ul>
                                {navItems.map((item) => (
                                    <li key={item.path}>
                                        <NavLink
                                            to={item.path}
                                            end
                                            className={({ isActive }) =>
                                                `flex items-center py-3 px-4 text-sm font-medium transition-colors ${isActive
                                                    ? 'text-primary-600 bg-primary-50 border-r-4 border-primary-600'
                                                    : 'text-light-700 hover:bg-light-50'
                                                }`
                                            }
                                        >
                                            <span className="ml-3">{item.icon}</span>
                                            <span>{item.name}</span>
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="mb-6">
                            <h3 className="text-xs uppercase text-light-500 font-medium px-4 mb-2">الموقع</h3>
                            <ul>
                                {/* Return to Website link */}
                                <li>
                                    <NavLink
                                        to="/"
                                        className="flex items-center py-3 px-4 text-sm font-medium text-light-700 hover:bg-light-50 hover:text-primary-600"
                                    >
                                        <span className="ml-3"><FaHome className="text-lg" /></span>
                                        <span>العودة إلى الموقع</span>
                                    </NavLink>
                                </li>
                            </ul>
                        </div>
                        <div className="mb-6">
                            <h3 className="text-xs uppercase text-light-500 font-medium px-4 mb-2">الحساب</h3>
                            <ul>
                                {accountItems.map((item) => (
                                    <li key={item.path}>
                                        <NavLink
                                            to={item.path}
                                            className={({ isActive }) =>
                                                `flex items-center py-3 px-4 text-sm font-medium transition-colors ${isActive
                                                    ? 'text-primary-600 bg-primary-50 border-r-4 border-primary-600'
                                                    : 'text-light-700 hover:bg-light-50'
                                                }`
                                            }
                                        >
                                            <span className="ml-3">{item.icon}</span>
                                            <span>{item.name}</span>
                                        </NavLink>
                                    </li>
                                ))}
                                <li>
                                    <button onClick={handleLogout} className="flex items-center w-full py-3 px-4 text-sm font-medium text-danger-500 hover:bg-danger-50 hover:text-danger-600">
                                        <span className="ml-3"><FaSignOutAlt className="text-lg" /></span>
                                        <span>تسجيل الخروج</span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default DashboardSidebar;