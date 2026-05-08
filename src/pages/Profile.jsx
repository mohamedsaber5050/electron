// src/pages/ProfilePage.jsx
import { useEffect } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfoAsync } from '../store/slices/authSlice';
import { GetUserFavorites } from '../store/slices/favoriteSlice';
import ProfileSidebar from '../components/profile/ProfileSidebar';
import PersonalInfoTab from '../components/profile/tabs/PersonalInfoTab';
import PhoneTab from '../components/profile/tabs/PhoneTab';
import AddressTab from '../components/profile/tabs/AddressTab';
import OrdersTab from '../components/profile/tabs/OrdersTab';
import WishlistTab from '../components/profile/tabs/WishlistTab';
import SecurityTab from '../components/profile/tabs/SecurityTab';
import { useState } from 'react';
import { Helmet } from 'react-helmet';

const ProfilePage = () => {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const { user, token, isAuthenticated } = useSelector((state) => state.auth);
    const favState = useSelector((state) => state.favorite);
    const dispatch = useDispatch();
    const [editMode, setEditMode] = useState(false);
    // Get active tab from URL or default to 'personal'
    const activeTab = searchParams.get('tab') || 'personal';

    useEffect(() => {
        if (token) {
            dispatch(getUserInfoAsync({ token }));
            dispatch(GetUserFavorites({ token }));
        }
    }, [dispatch, token]);

    // Scroll to top when tab changes
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.search]);

    if (!user?.firstName) {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600 mx-auto"></div>
                <p className="mt-4 text-light-600">جاري تحميل معلومات الحساب...</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 font-cairo text-light-900">
            <Helmet>
                <title>
                    {user?.firstName
                        ? `${user.firstName} ${user.lastName || ""} | حسابي - Electron`
                        : "حسابي | Electron"}
                </title>
                <meta
                    name="description"
                    content="إدارة الحساب، الطلبات، العناوين، وأرقام الهاتف في Electron"
                />
                <meta property="og:title" content="حسابي - Electron" />
                <meta
                    property="og:description"
                    content="إدارة بياناتك الشخصية ومتابعة طلباتك وقائمة رغباتك عبر حسابك في Electron"
                />
                <meta property="og:type" content="profile" />
            </Helmet>
            <Breadcrumbs
                items={[
                    { label: "الرئيسية", href: "/" },
                    { label: "حسابي", href: "/profile" },
                    activeTab === 'personal' ? null : {
                        label: getTabLabel(activeTab),
                        href: `/profile?tab=${activeTab}`
                    }
                ].filter(Boolean)}
                className="mb-6"
            />

            <div className="flex flex-col md:flex-row gap-8">
                <ProfileSidebar user={user} />

                <div className="flex-1">
                    {activeTab === 'personal' && (
                        <PersonalInfoTab
                            user={user}
                            editMode={editMode}
                            setEditMode={setEditMode}
                        />
                    )}

                    {activeTab === 'phones' && <PhoneTab />}
                    {activeTab === 'addresses' && <AddressTab />}
                    {activeTab === 'orders' && <OrdersTab />}
                    {activeTab === 'wishlist' && <WishlistTab />}
                    {activeTab === 'security' && <SecurityTab />}
                </div>
            </div>
        </div>
    );
};

// Helper function to get tab label
const getTabLabel = (tabId) => {
    switch (tabId) {
        case 'phones': return 'أرقام الهاتف';
        case 'addresses': return 'العناوين';
        case 'orders': return 'طلباتي';
        case 'wishlist': return 'قائمة الرغبات';
        case 'security': return 'الأمان';
        default: return '';
    }
};

export default ProfilePage;