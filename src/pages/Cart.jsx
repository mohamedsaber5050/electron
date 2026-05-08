import { useState, useEffect } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { FaTrash, FaArrowLeft, FaShoppingCart, FaSpinner } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import Breadcrumbs from '../components/Breadcrumbs';
import {
    GetUserCart,
    removeFromCart,
    updateCartItem,
    clearCart
} from '../store/slices/cartSlice';
import CartItemsList from '../components/cart/CartItemsList';
import OrderSummary from '../components/cart/OrderSummary';
import CheckoutForm from '../components/cart/CheckoutForm';
import { createOrder } from '../store/slices/orderSlice';
import { toast } from 'react-toastify';
import CartSkeletonLoader from '../components/CartSkeletonLoader';
import { Helmet } from 'react-helmet';

const CartPage = () => {
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    const location = useLocation();
    const { token } = useSelector((state) => state.auth);
    const { cartProducts, isLoading: cartLoading, totalAmount } = useSelector((state) => state.cart);
    const [updatingItems, setUpdatingItems] = useState({});
    const [removingItemId, setRemovingItemId] = useState(null);
    const [imageErrors, setImageErrors] = useState({});

    // Get current step from URL or default to 'cart'
    const step = searchParams.get('step') || 'cart';

    // Handle image errors per item
    const handleImageError = (id) => {
        setImageErrors(prev => ({ ...prev, [id]: true }));
    };

    // Fetch user cart on mount
    useEffect(() => {
        if (token) {
            dispatch(GetUserCart({ token }));
        }
    }, [dispatch, token]);

    // Handle quantity change
    const handleQuantityChange = async (productId, change) => {
        if (!token) return;

        const item = cartProducts.find(item => item.productId === productId);
        if (!item) return;

        const newQuantity = Math.max(1, item.quantity + change);

        setUpdatingItems(prev => ({ ...prev, [productId]: true }));

        try {
            await dispatch(updateCartItem({
                body: {
                    productId,
                    quantity: newQuantity
                },
                token
            })).unwrap();
        } catch (error) {
        } finally {
            setUpdatingItems(prev => {
                const newState = { ...prev };
                delete newState[productId];
                return newState;
            });
        }
    };

    // Remove item from cart
    const removeItem = async (productId) => {
        if (!token) return;

        setRemovingItemId(productId);
        try {
            await dispatch(removeFromCart({ id: productId, token })).unwrap();
        } catch (error) {
        } finally {
            setRemovingItemId(null);
        }
    };

    // Clear entire cart
    const handleClearCart = async () => {
        if (!token || !window.confirm('هل أنت متأكد أنك تريد إفراغ سلة التسوق؟')) return;

        try {
            await dispatch(clearCart({ token })).unwrap();
        } catch (error) {
        }
    };

    // In your CheckoutForm.js

    const handleCheckout = async (values, { setSubmitting }) => {
        setSubmitting(true);
        try {
            const actionResult = await dispatch(createOrder({ token, body: values }));
            const responseData = actionResult.payload?.data;

            const currentDomain = window.location.origin;

            if (actionResult.meta.requestStatus == "rejected") {
                toast.error(actionResult.payload.data.message)
                return
            }

            if (values.paymentMethod === 'CashOnDelivery') {
                // For cash on delivery, redirect directly to payment status page
                const paymentStatusUrl = `${currentDomain}/payment-status?paymentMethod=CashOnDelivery&orderSuccess=true`;
                window.location.href = paymentStatusUrl;
            } else {
                // For card payments, redirect to payment page
                const checkoutId = responseData?.checkoutId;
                if (checkoutId) {
                    const paymentUrl = `${currentDomain}/payment?checkoutId=${checkoutId}&paymentMethod=${values.paymentMethod}`;
                    window.location.href = paymentUrl;
                } else {
                    const errorMsg = responseData?.message || 'Could not initiate payment. Please try again.';
                    toast.error(errorMsg);
                }
            }
        } catch (error) {
            const errorMessage = error.message || 'حدث خطأ أثناء إتمام الطلب';
            // Handle specific coupon-related errors
            if (error.status === 403) {
                toast.error('لا يمكنك استخدام نفس الكوبون أكثر من مرة.');
            } else if (error.status === 400) {
                if (error.message.includes('الحد الاقصى')) {
                    toast.error('تم استخدام الكوبون الحد الأقصى من المرات.');
                } else if (error.message.includes('غير صالح او منتهي')) {
                    toast.error('الكوبون غير صالح أو منتهي.');
                } else {
                    toast.error(errorMessage);
                }
            } else {
                toast.error(errorMessage);
            }
        } finally {
            setSubmitting(false);
        }
    };

    // Navigate to checkout step
    const goToCheckout = () => {
        setSearchParams({ step: 'checkout' });
    };

    // Navigate back to cart
    const goToCart = () => {
        setSearchParams({});
    };

    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            <Helmet>
                <title>{step === 'checkout' ? "إتمام الطلب | المتجر" : "عربة التسوق | المتجر"}</title>
                <meta
                    name="description"
                    content={
                        step === 'checkout'
                            ? "أكمل عملية الشراء الخاصة بك بسهولة وأمان في متجرنا."
                            : "تصفح عربة التسوق الخاصة بك وأكمل عملية الشراء في متجرنا."
                    }
                />
                <meta property="og:title" content={step === 'checkout' ? "إتمام الطلب" : "عربة التسوق"} />
                <meta
                    property="og:description"
                    content={
                        step === 'checkout'
                            ? "إتمام الطلب والدفع عبر طرق متعددة بأمان."
                            : "إدارة منتجاتك في عربة التسوق الخاصة بك."
                    }
                />
                <meta property="og:type" content="website" />
            </Helmet>

            <Breadcrumbs
                items={[
                    { label: "الرئيسية", href: "/" },
                    {
                        label: step === 'checkout' ? "إتمام الطلب" : "عربة التسوق",
                        href: step === 'checkout' ? "/cart?step=checkout" : "/cart"
                    },
                ]}
                className="mb-6"
            />

            <div className="flex justify-between mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-light-800">
                    {step === 'checkout' ? "إتمام الطلب" : "عربة التسوق"}
                </h1>

                {step !== 'checkout' && (
                    <button
                        onClick={handleClearCart}
                        disabled={cartLoading}
                        className={`flex items-center justify-center text-danger-600 hover:text-danger-800 px-4 py-2 border border-danger-600 rounded-lg font-medium disabled:opacity-50 ${cartLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <FaTrash className="ml-1" />
                        إفراغ السلة
                    </button>
                )}
            </div>

            {cartLoading ? (
                <CartSkeletonLoader step={"cart"} />
            ) : cartProducts?.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                    <FaShoppingCart className="mx-auto text-light-300 text-5xl mb-4" />
                    <h2 className="text-xl font-medium text-light-700 mb-2">عربة التسوق فارغة</h2>
                    <p className="text-light-500 mb-6">ليس لديك أي عناصر في سلة التسوق الخاصة بك</p>
                    <Link
                        to="/shop"
                        className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg inline-flex items-center"
                    >
                        تصفح المنتجات
                    </Link>
                </div>
            ) : step === 'checkout' ? (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="grid md:grid-cols-3 gap-8"
                >
                    <div className="md:col-span-2">
                        <CheckoutForm
                            goToCart={goToCart}
                            handleCheckout={handleCheckout}
                            cartProducts={cartProducts}
                            totalAmount={totalAmount}
                        />
                    </div>

                    <OrderSummary
                        cartProducts={cartProducts}
                        totalAmount={totalAmount}
                        imageErrors={imageErrors}
                        handleImageError={handleImageError}
                        isCheckout={true}
                    />
                </motion.div>
            ) : (
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <CartItemsList
                            cartProducts={cartProducts}
                            updatingItems={updatingItems}
                            removingItemId={removingItemId}
                            imageErrors={imageErrors}
                            handleImageError={handleImageError}
                            handleQuantityChange={handleQuantityChange}
                            removeItem={removeItem}
                        />
                    </div>

                    <OrderSummary
                        cartProducts={cartProducts}
                        totalAmount={totalAmount}
                        imageErrors={imageErrors}
                        handleImageError={handleImageError}
                    />

                    {/* Cart actions */}
                    <div className="md:col-span-3 flex justify-start">
                        <button
                            onClick={goToCheckout}
                            disabled={cartLoading || cartProducts?.length === 0}
                            className="w-full md:w-auto bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50"
                        >
                            اتمام الطلب
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CartPage;