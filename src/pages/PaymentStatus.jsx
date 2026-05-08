import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { paymentStatus } from '../store/slices/orderSlice';
import { FaSpinner, FaCheckCircle, FaTimesCircle, FaMoneyBillWave } from 'react-icons/fa';
import { useMemo } from 'react';

const PaymentStatus = () => {
    const [searchParams] = useSearchParams();
    const [isCashOnDelivery, setIsCashOnDelivery] = useState(false);
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const {
        isLoading,
        error,
        paymentStatus: paymentState,  // Renamed to avoid conflict
        message
    } = useSelector((state) => state.order);

    // Get payment method from URL or session storage
    const paymentMethod = searchParams.get('paymentMethod');
    const resourcePath = searchParams.get('resourcePath');
    const orderSuccess = searchParams.get('orderSuccess') === 'true';

    // تحويل القيم إلى تبعيات مستقرة
    const stableParams = useMemo(() => ({
        paymentMethod: searchParams.get('paymentMethod'),
        resourcePath: searchParams.get('resourcePath'),
        orderSuccess: searchParams.get('orderSuccess') === 'true'
    }), [searchParams]);

    useEffect(() => {
        if (stableParams.paymentMethod === 'CashOnDelivery' && stableParams.orderSuccess) {
            setIsCashOnDelivery(true);
            return;
        }

        if (stableParams.resourcePath && token) {
            dispatch(paymentStatus({
                resourcePath: stableParams.resourcePath,
                token
            }));
        }
    }, [dispatch, token, stableParams]);

    // Handle cash on delivery scenario
    if (isCashOnDelivery) {
        return (
            <div className="flex flex-col items-center justify-center text-center py-20">
                <FaMoneyBillWave className="text-5xl text-green-500 mb-4" />
                <h2 className="text-2xl font-semibold">شكراً لطلبك!</h2>
                <p className="text-gray-600 mb-6">
                    تم استلام طلبك بنجاح. سوف تقوم بالدفع عند استلام الطلب.
                </p>
                <Link to="/profile?tab=orders" className="bg-blue-600 text-white px-6 py-2 rounded-lg">
                    عرض طلباتك
                </Link>
            </div>
        );
    }

    // Handle loading state
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center text-center py-20">
                <FaSpinner className="animate-spin text-4xl text-blue-500 mb-4" />
                <h2 className="text-2xl font-semibold">جاري التحقق من الدفع...</h2>
                <p className="text-gray-600">يرجى عدم إغلاق هذه النافذة.</p>
            </div>
        );
    }

    // Handle payment error state
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center text-center py-20">
                <FaTimesCircle className="text-5xl text-red-500 mb-4" />
                <h2 className="text-2xl font-semibold">فشل الدفع</h2>
                <p className="text-gray-600 mb-6">
                    {error.message || 'حدث خطأ أثناء التحقق من الدفع.'}
                </p>
                <Link to="/cart" className="bg-blue-600 text-white px-6 py-2 rounded-lg">
                    العودة إلى السلة
                </Link>
            </div>
        );
    }

    // Handle payment status from Redux
    if (paymentState) {
        return paymentState.isPaid ? (
            <div className="flex flex-col items-center justify-center text-center py-20">
                <FaCheckCircle className="text-5xl text-green-500 mb-4" />
                <h2 className="text-2xl font-semibold">شكراً لطلبك!</h2>
                <p className="text-gray-600 mb-6">
                    {paymentState.description || 'تمت معالجة طلبك بنجاح.'}
                </p>
                <Link to="/profile?tab=orders" className="bg-blue-600 text-white px-6 py-2 rounded-lg">
                    عرض طلباتك
                </Link>
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center text-center py-20">
                <FaTimesCircle className="text-5xl text-red-500 mb-4" />
                <h2 className="text-2xl font-semibold">فشل الدفع</h2>
                <p className="text-gray-600 mb-6">
                    {paymentState.description || 'لم يتم تأكيد الدفع. الرجاء المحاولة مرة أخرى.'}
                </p>
                <Link to="/cart" className="bg-blue-600 text-white px-6 py-2 rounded-lg">
                    العودة إلى السلة
                </Link>
            </div>
        );
    }

    // Handle case where paymentState is not available
    return (
        <div className="flex flex-col items-center justify-center text-center py-20">
            <FaTimesCircle className="text-5xl text-red-500 mb-4" />
            <h2 className="text-2xl font-semibold">خطأ غير متوقع</h2>
            <p className="text-gray-600 mb-6">
                {message || 'لم نتمكن من التحقق من حالة الدفع. الرجاء التحقق من طلباتك.'}
            </p>
            <div className="flex gap-4">
                <Link to="/profile?tab=orders" className="bg-blue-600 text-white px-6 py-2 rounded-lg">
                    عرض طلباتك
                </Link>
                <Link to="/" className="bg-gray-600 text-white px-6 py-2 rounded-lg">
                    الصفحة الرئيسية
                </Link>
            </div>
        </div>
    );
};

export default PaymentStatus;