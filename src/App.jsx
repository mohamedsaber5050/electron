import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getUserInfoAsync } from './store/slices/authSlice.js';
import 'react-lazy-load-image-component/src/effects/blur.css';

// Lazy-loaded components
const Layout = lazy(() => import('./pages/Layout'));
const Home = lazy(() => import('./pages/Home'));
const Profile = lazy(() => import('./pages/Profile'));
const Cart = lazy(() => import('./pages/Cart'));
const Orders = lazy(() => import('./pages/Orders'));
const Contact = lazy(() => import('./pages/Contact'));
const CategoryProducts = lazy(() => import('./pages/CategoryProducts'));
const Product = lazy(() => import('./pages/Product'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Shop = lazy(() => import('./pages/Shop'));
const Order = lazy(() => import('./pages/Order'));
const NotFound = lazy(() => import('./components/NotFound'));
const BrandProducts = lazy(() => import('./pages/BrandProducts'));
const DashLayout = lazy(() => import('./dashboard/DashLayout'));
const Dashboard = lazy(() => import('./dashboard/Home'));
const AdminProductsPage = lazy(() => import('./dashboard/Products'));
const AdminCategories = lazy(() => import('./dashboard/Categories'));
const AdminBrands = lazy(() => import('./dashboard/Brands'));
const AdminCoupons = lazy(() => import('./dashboard/Coupons'));
const DashUsers = lazy(() => import('./dashboard/Users'));
const DashOrders = lazy(() => import('./dashboard/Orders'));
const AddProduct = lazy(() => import('./dashboard/AddProduct'));
const UpdateProduct = lazy(() => import('./dashboard/UpdateProduct'));
const DashOrder = lazy(() => import('./dashboard/Order'));
const DashBanners = lazy(() => import('./dashboard/DashBanners'));
const DeliveryMethods = lazy(() => import('./dashboard/DeliveryMethods'));
const RouteGuard = lazy(() => import('./components/RouteGuard.jsx'));
const Unauthorized = lazy(() => import('./pages/Unauthorized'));
const ProductDetailPage = lazy(() => import('./dashboard/ProductDetails.jsx'));
const FixedPagesPage = lazy(() => import('./dashboard/FixedPagesPage.jsx'));
const AddFixedPage = lazy(() => import('./dashboard/AddFixedPage.jsx'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage.jsx'));
const UpdateFixedPage = lazy(() => import('./dashboard/UpdateFixedPage.jsx'));
const TermsAndConditionsPage = lazy(() => import('./pages/TermsAndConditions.jsx'));
const ReturnsPolicyPage = lazy(() => import('./pages/ReturnsPolicy.jsx'));
const AboutPage = lazy(() => import('./pages/About.jsx'));
const PaymentPage = lazy(() => import('./pages/PaymentPage.jsx'));
const PaymentStatus = lazy(() => import('./pages/PaymentStatus.jsx'));
const LoadingScreen = lazy(() => import('./components/LoadingScreen'));
const CouponPage = lazy(() => import('./dashboard/CouponPage.jsx'));
const OffersPage = lazy(() => import('./pages/Offers.jsx'));
const DashFooter = lazy(() => import('./dashboard/DashFooter.jsx'));
const DeliveryPolicyPage = lazy(() => import('./pages/DeliveryPolicyPage.jsx'));
const DashHelpServices = lazy(() => import('./dashboard/DashHelpServices.jsx'));
const ChatbotSettings = lazy(() => import('./dashboard/ChatbotSettings.jsx'));

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={<LoadingScreen />}>
        <Layout />
      </Suspense>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: 'profile', element: <Profile /> },
      { path: 'cart', element: <Cart /> },
      { path: 'wishlist', element: <Wishlist /> },
      { path: 'my-orders', element: <Orders /> },
      { path: 'my-orders/:id', element: <Order /> },
      { path: 'contact', element: <Contact /> },
      { path: 'shop', element: <Shop /> },
      { path: 'offers', element: <OffersPage /> },
      { path: 'category/:id', element: <CategoryProducts /> },
      { path: 'brand/:id', element: <BrandProducts /> },
      { path: 'product/:id', element: <Product /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'privacy-policy', element: <PrivacyPolicyPage /> },
      { path: 'terms-conditions', element: <TermsAndConditionsPage /> },
      { path: 'returns-policy', element: <ReturnsPolicyPage /> },
      { path: 'delivery-policy', element: <DeliveryPolicyPage /> },
      { path: 'payment', element: <PaymentPage /> },
      { path: 'payment-status', element: <PaymentStatus /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/dashboard',
    element: (
      <Suspense fallback={<LoadingScreen />}>
        <RouteGuard roles={['Admin', 'Manager']}>
          <DashLayout />
        </RouteGuard>
      </Suspense>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      {
        path: 'users',
        element: (
          <RouteGuard roles={['Admin']}>
            <DashUsers />
          </RouteGuard>
        ),
      },
      {
        path: 'orders',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <DashOrders />
          </RouteGuard>
        ),
      },
      {
        path: 'orders/:id',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <DashOrder />
          </RouteGuard>
        ),
      },
      {
        path: 'products',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <AdminProductsPage />
          </RouteGuard>
        ),
      },
      {
        path: 'products/:id',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <ProductDetailPage />
          </RouteGuard>
        ),
      },
      {
        path: 'products/add',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <AddProduct />
          </RouteGuard>
        ),
      },
      {
        path: 'products/edit/:id',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <UpdateProduct />
          </RouteGuard>
        ),
      },
      {
        path: 'categories',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <AdminCategories />
          </RouteGuard>
        ),
      },
      {
        path: 'brands',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <AdminBrands />
          </RouteGuard>
        ),
      },
      {
        path: 'sliders',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <DashBanners />
          </RouteGuard>
        ),
      },
      {
        path: 'coupons',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <AdminCoupons />
          </RouteGuard>
        ),
      },
      {
        path: 'coupons/:id',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <CouponPage />
          </RouteGuard>
        ),
      },
      {
        path: 'delivery-methods',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <DeliveryMethods />
          </RouteGuard>
        ),
      },
      {
        path: 'fixed-pages',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <FixedPagesPage />
          </RouteGuard>
        ),
      },
      {
        path: 'fixed-pages/add',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <AddFixedPage />
          </RouteGuard>
        ),
      },
      {
        path: 'fixed-pages/update/:id',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <UpdateFixedPage />
          </RouteGuard>
        ),
      },
      {
        path: 'footer-data',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <DashFooter />
          </RouteGuard>
        ),
      },
      {
        path: 'help-services',
        element: (
          <RouteGuard roles={['Admin', 'Manager']}>
            <DashHelpServices />
          </RouteGuard>
        ),
      },
      {
        path: 'chatbot-settings',
        element: (
          <RouteGuard roles={['Admin']}>
            <ChatbotSettings />
          </RouteGuard>
        ),
      },
    ],
  },
  {
    path: '/unauthorized',
    element: (
      <Suspense fallback={<LoadingScreen />}>
        <Unauthorized />
      </Suspense>
    ),
  },
]);

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(getUserInfoAsync({ token }));
    }
  }, [token, dispatch]);
  return (
    <>
      <LoadingScreen />
      <RouterProvider router={router} />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={true}
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </>
  )
}

export default App;