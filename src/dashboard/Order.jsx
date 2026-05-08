import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaMoneyBillWave, FaCreditCard, FaTruck, FaArrowLeft, FaUser, FaEnvelope, FaPhone, FaSpinner, FaDownload } from 'react-icons/fa';
import { getOrderDetailsForAdmin, printOrderInvoice, updateOrderStatus } from '../store/slices/orderSlice';
import {
    FaCcVisa,
    FaCcMastercard,
    FaQrcode
} from 'react-icons/fa';
import { renderPrice } from '../utils/renderPrice';
import defaultImage from "./../assets/no-image.png"
const DashOrder = () => {
    const params = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { token } = useSelector(state => state.auth);
    const orderState = useSelector(state => state.order);
    const order = orderState?.currentOrder;
    const [status, setStatus] = useState(order?.status || '');
    const [isDownloadingInvoice, setIsDownloadingInvoice] = useState(false);

    // Fetch order details on mount
    useEffect(() => {
        dispatch(getOrderDetailsForAdmin({ token, orderId: params.id }));
    }, [dispatch, token, params.id]);

    // Update status state when order data changes
    useEffect(() => {
        if (order) {
            setStatus(order.status);
        }
    }, [order]);


    // Handle invoice download
    const handleDownloadInvoice = async () => {
        setIsDownloadingInvoice(true);
        try {
            const response = await dispatch(printOrderInvoice({ orderId: params.id, token })).unwrap();

            // Create a blob from the response data
            const blob = new Blob([response], { type: 'application/pdf' });

            // Create a URL for the blob
            const url = window.URL.createObjectURL(blob);

            // Create a temporary link element
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${order.id}.pdf`);

            // Trigger the download
            document.body.appendChild(link);
            link.click();

            // Clean up
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            // You might want to show an error message to the user here
        } finally {
            setIsDownloadingInvoice(false);
        }
    };

    // Handle status update
    const handleStatusUpdate = async (newStatus) => {
        try {
            await dispatch(updateOrderStatus({
                token,
                body: {
                    orderId: parseInt(params.id),
                    status: parseInt(newStatus)
                }
            })).unwrap();
            setStatus(newStatus);
        } catch (error) {
            console.error('Failed to update order status:', error);
        }
    };

    // Get status badge
    const getStatusBadge = (status) => {
        switch (status) {
            case 0:
                return { text: 'معلق', color: 'bg-amber-100 text-amber-800 ring-amber-300/30' };
            case 1:
                return { text: 'قيد المعالجة', color: 'bg-blue-100 text-blue-800 ring-blue-300/30' };
            case 2:
                return { text: 'تم الشحن', color: 'bg-indigo-100 text-indigo-800 ring-indigo-300/30' };
            case 3:
                return { text: 'تم التسليم', color: 'bg-emerald-100 text-emerald-800 ring-emerald-300/30' };
            case 4:
                return { text: 'ملغى', color: 'bg-red-100 text-red-800 ring-red-300/30' };
            default:
                return { text: 'غير معروف', color: 'bg-gray-100 text-gray-800 ring-gray-300/30' };
        }
    };

    // Get payment method text
    const getPaymentMethod = (method) => {
        switch (method) {
            case 0: // Visa
                return {
                    text: 'فيزا',
                    icon: <FaCcVisa className="me-2 text-blue-900" />
                };
            case 1: // Mada
                return {
                    text: 'مدى',
                    icon: <FaCreditCard className="me-2 text-green-600" />
                };
            case 2: // Mastercard
                return {
                    text: 'ماستر كارد',
                    icon: <FaCcMastercard className="me-2 text-red-600" />
                };
            case 3: // Cash on delivery
                return {
                    text: 'الدفع عند التسليم',
                    icon: <FaMoneyBillWave className="me-2 text-green-500" />
                };
            case 4: // Mobile Wallet
                return {
                    text: 'محفظة إلكترونية',
                    icon: <FaQrcode className="me-2 text-purple-600" />
                };
            default:
                return {
                    text: 'غير معروف',
                    icon: <FaCreditCard className="me-2 text-gray-600" />
                };
        }
    };

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'غير محدد';
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Handle back navigation
    const handleBack = () => {
        navigate('/dashboard/orders');
    };

    if (orderState.isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-indigo-600"></div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center text-gray-500 text-lg font-medium">
                    لا يوجد طلب بهذا الرقم
                </div>
            </div>
        );
    }

    const statusBadge = getStatusBadge(status);
    const payment = getPaymentMethod(order.paymentMethod);

    return (
        <div className="min-h-screen bg-light-100 py-4 md:py-8 px-4">
            {/* Header */}
            <div className="container mb-6 md:mb-8">
                <div className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-2 md:gap-4">
                        <button
                            onClick={handleBack}
                            className="p-1 md:p-2 text-light-600 hover:text-indigo-600 transition-colors duration-200"
                            title="رجوع"
                        >
                            <FaArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                        <h1 className="text-xl md:text-3xl font-bold text-light-900">تفاصيل الطلب #{order.id}</h1>
                    </div>
                    <div className="">
                        {/* Download Invoice Button */}
                        <button
                            onClick={handleDownloadInvoice}
                            disabled={isDownloadingInvoice}
                            className="w-full bg-primary-500 text-white py-2 px-5 rounded-lg hover:bg-primary-600 disabled:bg-gray-400 transition-colors mt-4 flex items-center justify-center gap-2"
                        >
                            {isDownloadingInvoice ? (
                                <>
                                    <FaSpinner className="animate-spin" />
                                    جاري التحميل...
                                </>
                            ) : (
                                <>
                                    <FaDownload className="ms-2" />
                                    تحميل الفاتورة
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
                {/* Customer Info */}
                <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 transition-all duration-200">
                    <h2 className="text-lg md:text-xl font-semibold text-light-900 mb-3 md:mb-4 pb-2 border-b border-light-200">
                        معلومات العميل
                    </h2>
                    <div className="flex justify-between items-center flex-wrap gap-3 md:gap-4">
                        <div className="flex justify-between items-center py-1 md:py-2 gap-2">
                            <span className="text-light-600 font-medium flex items-center gap-2">
                                <FaUser className="text-light-500" />
                                الاسم:
                            </span>
                            <span className="font-medium text-light-900">
                                {order.firstName} {order.lastName}
                            </span>
                        </div>
                        <div className="flex justify-between items-center py-1 md:py-2 gap-2">
                            <span className="text-light-600 font-medium flex items-center gap-2">
                                <FaEnvelope className="text-light-500" />
                                البريد الإلكتروني:
                            </span>
                            <span className="font-medium text-light-900 break-all">
                                {order.email}
                            </span>
                        </div>
                        <div className="flex justify-between items-center py-1 md:py-2 gap-2">
                            <span className="text-light-600 font-medium flex items-center gap-2">
                                <FaPhone className="text-light-500" />
                                رقم الهاتف:
                            </span>
                            <span className="font-medium text-light-900">
                                {order.phoneNumber}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                    {/* Order Info */}
                    <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 transition-all duration-200 lg:col-span-2">
                        <h2 className="text-lg md:text-xl font-semibold text-light-900 mb-3 md:mb-4 pb-2 border-b border-light-200">
                            معلومات الطلب
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                            {[
                                { label: 'رقم الطلب', value: `#${order.id}` },
                                { label: 'تاريخ الطلب', value: formatDate(order.orderDate), icon: <FaCalendarAlt /> },
                                { label: 'تاريخ الإنشاء', value: formatDate(order.createdAt), icon: <FaCalendarAlt /> },
                                {
                                    label: 'حالة الطلب',
                                    value: (
                                        <select
                                            className={`w-full px-3 py-1.5 rounded-full text-sm font-medium ${statusBadge.color} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200`}
                                            value={status}
                                            onChange={(e) => handleStatusUpdate(e.target.value)}
                                        >
                                            <option value="0">معلق</option>
                                            <option value="1">قيد المعالجة</option>
                                            <option value="2">تم الشحن</option>
                                            <option value="3">تم التسليم</option>
                                            <option value="4">ملغى</option>
                                        </select>
                                    )
                                },
                                { label: 'طريقة الدفع', value: <span className="flex items-center">{payment.icon}{payment.text}</span> },
                                { label: 'تم الدفع', value: order.isPaid ? 'نعم' : 'لا' },
                                { label: 'طريقة التوصيل', value: order.deliveryMethod, icon: <FaTruck /> },
                                { label: 'العنوان', value: order.address },
                                { label: 'تاريخ الشحن', value: order.shipDate ? formatDate(order.shipDate) : 'لم يتم الشحن', icon: <FaCalendarAlt /> },
                                { label: 'قيمة الخصم', value: order.discountValue > 0 ? `${order.discountValue} ر.س` : "لا يوجد خصم" }
                            ].map((item, index) => (
                                <div key={index} className="flex justify-between items-center py-1 md:py-2">
                                    <span className="text-light-600 font-medium flex items-center gap-2 text-sm md:text-base">
                                        {item.icon && <span className="text-light-500">{item.icon}</span>}
                                        {item.label}:
                                    </span>
                                    <span className="font-medium text-light-900 text-sm md:text-base text-left max-w-[50%] break-words">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 transition-all duration-200">
                        <h2 className="text-lg md:text-xl font-semibold text-light-900 mb-3 md:mb-4 pb-2 border-b border-light-200">
                            معلومات الدفع
                        </h2>
                        <div className="space-y-3 md:space-y-4">
                            <div className="flex justify-between items-center py-1 md:py-2">
                                <span className="text-light-600 font-medium">المبلغ الفرعي:</span>
                                <span className="font-bold text-base md:text-xl text-light-900">{renderPrice(order.priceBeforeDiscount, "sm")}</span>
                            </div>
                            {order.deliveryPrice > 0 && (
                                <div className="flex justify-between">
                                    <span>الشحن</span>
                                    <span>{renderPrice(order.deliveryPrice, "sm")}</span>
                                </div>
                            )}
                            {order.taxAmount > 0 && (
                                <div className="flex justify-between">
                                    <span>الضرائب</span>
                                    <span>{renderPrice(order.taxAmount, "sm")}</span>
                                </div>
                            )}
                            {order.discountValue > 0 && (
                                <div className="flex justify-between text-green-600">
                                    <span>قيمة الخصم</span>
                                    <span>-{renderPrice(order.discountValue || 0, "md")}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-bold text-lg mt-3 pt-3 border-t border-light-200">
                                <span>المجموع النهائي</span>
                                <span>{renderPrice(order.finalPrice || order.priceAfterDiscount || 0, "lg")}</span>
                            </div>
                            {order.couponCode && (
                                <div className="flex justify-between text-sm text-light-500 mt-2">
                                    <span>كود الخصم:</span>
                                    <span>{order.couponCode}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 transition-all duration-200 hover:shadow-md">
                    <h2 className="text-lg md:text-xl font-semibold text-light-900 mb-3 md:mb-4 pb-2 border-b border-light-200">
                        عناصر الطلب
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px]">
                            <thead className="bg-light-100">
                                <tr>
                                    {['الصورة', 'اسم المنتج', 'الكمية', 'السعر الأصلي', 'السعر بعد الخصم', 'الإجمالي'].map((header, index) => (
                                        <th
                                            key={index}
                                            className="py-3 px-4 md:py-4 md:px-6 text-right font-semibold text-light-700 text-xs md:text-sm uppercase tracking-wider"
                                        >
                                            {header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {order.items && order.items.length > 0 ? (
                                    order.items.map((item, index) => (
                                        <tr
                                            key={index}
                                            className="border-b border-light-200 hover:bg-light-50 transition-colors duration-150"
                                        >
                                            <td className="py-3 px-4 md:py-4 md:px-6">
                                                <img
                                                    src={`https://graduation-project-saif.runasp.net/${item.productImage}`}
                                                    alt={item.productName}
                                                    className="w-12 h-12 md:w-16 md:h-16 object-contain rounded-lg shadow-sm"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = defaultImage;
                                                    }}
                                                />
                                            </td>
                                            <td className="py-3 px-4 md:py-4 md:px-6 font-medium text-light-900 text-sm md:text-base">
                                                {item.productName}
                                            </td>
                                            <td className="py-3 px-4 md:py-4 md:px-6 text-light-600">{item.quantity}</td>
                                            <td className="py-3 px-4 md:py-4 md:px-6 text-light-600">{item.priceBeforeDiscount} ر.س</td>
                                            <td className="py-3 px-4 md:py-4 md:px-6 text-gray-600">{item.discountedPrice} ر.س</td>
                                            <td className="py-3 px-4 md:py-4 md:px-6 font-medium text-gray-900">{item.totalPrice} ر.س</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-6 md:py-8 text-center text-gray-500">
                                            لا توجد عناصر في الطلب
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Back Button */}
            <div className="max-w-7xl mx-auto mt-4 md:mt-6">
                <button
                    onClick={handleBack}
                    className="px-4 py-2 md:px-6 md:py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-all duration-200 flex items-center gap-2 text-sm md:text-base"
                >
                    <FaArrowLeft />
                    رجوع إلى قائمة الطلبات
                </button>
            </div>
        </div>
    );
};

export default DashOrder;