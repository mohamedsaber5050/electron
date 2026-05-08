import { Link, useParams } from 'react-router-dom';
import {
    FaTruck, FaCreditCard, FaMapMarkerAlt, FaBox, FaCcVisa,
    FaCcMastercard, FaMoneyBillWave, FaQrcode, FaSpinner, FaTimes,
    FaCheck, FaShoppingBag, FaShippingFast, FaHome, FaDownload
} from 'react-icons/fa';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { getOrderDetails, printOrderInvoice } from '../store/slices/orderSlice';
import { getOneProductAsync } from '../store/slices/productSlice';
import { format } from 'date-fns';
import ar from 'date-fns/locale/ar';
import NotFound from '../components/NotFound';
import DefaultProductImage from '../assets/no-image.png';
import { renderPrice } from '../utils/renderPrice';
import AddReviewModal from '../components/AddReview';
import { Helmet } from 'react-helmet';
import { LazyLoadImage } from "react-lazy-load-image-component";

// Get current user ID from token
const getCurrentUserId = () => {
    try {
        const token = localStorage.getItem('electronToken');
        if (!token) return null;

        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload._id;
    } catch (error) {
        return null;
    }
};

const Order = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const { currentOrder: order, error } = useSelector((state) => state.order);
    const { product, isLoading: productLoading } = useSelector((state) => state.product);
    const [isLoading, setIsLoading] = useState(true);
    const [isDownloadingInvoice, setIsDownloadingInvoice] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedProductForReview, setSelectedProductForReview] = useState(null);
    const [productReviews, setProductReviews] = useState({}); // Store reviews for each product

    // Map status codes to display values
    const statusDisplay = {
        0: { text: 'تم الطلب', color: 'bg-blue-100 text-blue-800' },
        1: { text: 'قيد المعالجة', color: 'bg-yellow-100 text-yellow-800' },
        2: { text: 'تم الشحن', color: 'bg-indigo-100 text-indigo-800' },
        3: { text: 'تم التوصيل', color: 'bg-green-100 text-green-800' },
        4: { text: 'ملغى', color: 'bg-red-100 text-red-800' },
    };

    // Get payment method text
    const getPaymentMethod = (method) => {
        switch (method) {
            case 0: return { text: 'فيزا', icon: <FaCcVisa className="me-2 text-blue-900" /> };
            case 1: return { text: 'مدى', icon: <FaCreditCard className="me-2 text-green-600" /> };
            case 2: return { text: 'ماستر كارد', icon: <FaCcMastercard className="me-2 text-red-600" /> };
            case 3: return { text: 'الدفع عند التسليم', icon: <FaMoneyBillWave className="me-2 text-green-500" /> };
            case 4: return { text: 'محفظة إلكترونية', icon: <FaQrcode className="me-2 text-purple-600" /> };
            default: return { text: 'غير معروف', icon: <FaCreditCard className="me-2 text-light-600" /> };
        }
    };

    // دالة لفتح مودال التقييم
    const handleOpenReviewModal = (product) => {
        setSelectedProductForReview(product);
        setShowReviewModal(true);
    };

    // دالة لإغلاق المودال وتحديث بيانات الطلب
    const handleReviewAdded = () => {
        setShowReviewModal(false);
        setSelectedProductForReview(null);
        // إعادة جلب تفاصيل الطلب لتحديث حالة التقييمات
        dispatch(getOrderDetails({ token, orderId: id }));
        // إعادة جلب بيانات المنتجات لتحديث حالة التقييمات
        order?.items?.forEach((item) => {
            dispatch(getOneProductAsync({ token, id: item.productId }));
        });
    };

    // Format date to Arabic
    const formatDate = (dateString) => {
        if (!dateString) return null;
        return format(new Date(dateString), 'dd MMMM yyyy', { locale: ar });
    };

    // Handle invoice download
    const handleDownloadInvoice = async () => {
        setIsDownloadingInvoice(true);
        try {
            const response = await dispatch(printOrderInvoice({ token, orderId: id })).unwrap();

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

    // Fetch product details to check reviews
    useEffect(() => {
        if (token && order?.items) {
            order.items.forEach((item) => {
                dispatch(getOneProductAsync({ token, id: item.productId })).then((result) => {
                    if (result.meta.requestStatus === 'fulfilled') {
                        setProductReviews((prev) => ({
                            ...prev,
                            [item.productId]: result.payload.data.reviews || [],
                        }));
                    }
                });
            });
        }
    }, [token, order, dispatch]);

    useEffect(() => {
        if (token) {
            setIsLoading(true);
            dispatch(getOrderDetails({ token, orderId: id }))
                .finally(() => setIsLoading(false));
        }
    }, [token, dispatch, id]);

    if (isLoading || productLoading) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <FaSpinner className="animate-spin text-4xl text-primary-600 mx-auto mb-4" />
                <p className="text-lg">جاري تحميل تفاصيل الطلب...</p>
            </div>
        );
    }

    if (!order || error) {
        return <NotFound message="الطلب الذي تبحث عنه غير موجود." />;
    }

    // Timeline steps
    const timelineSteps = [
        { status: 0, label: 'تم الطلب', icon: <FaShoppingBag />, dateField: 'orderDate' },
        { status: 1, label: 'قيد المعالجة', icon: <FaBox />, dateField: null },
        { status: 2, label: 'تم الشحن', icon: <FaShippingFast />, dateField: 'shipDate' },
        { status: 3, label: 'تم التوصيل', icon: <FaHome />, dateField: 'deliveryDate' }
    ];

    // Check if the user has already reviewed the product
    const hasUserReviewed = (productId) => {
        const userId = getCurrentUserId();
        if (!userId || !productReviews[productId]) return false;
        return productReviews[productId].some((review) => review.userId === userId);
    };

    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            <Helmet>
                <title>{`Electron | تفاصيل الطلب رقم ${order.id}`}</title>
                <meta
                    name="description"
                    content={`تتبع حالة طلبك رقم ${order.id} من Electron، اعرف تفاصيل المنتجات، الفاتورة، حالة الشحن والتوصيل.`}
                />
                <meta property="og:title" content={`Electron - تفاصيل الطلب رقم ${order.id}`} />
                <meta
                    property="og:description"
                    content="تابع حالة الطلبات الخاصة بك على Electron: من الطلب، المعالجة، الشحن وحتى التوصيل."
                />
                <meta property="og:type" content="website" />
            </Helmet>

            <Breadcrumbs
                items={[
                    { label: 'الرئيسية', href: '/' },
                    { label: 'طلباتي', href: '/my-orders' },
                    { label: `طلب #${order.id}`, href: `/my-orders/${order.id}` },
                ]}
                className="mb-6"
            />

            {/* Timeline Section */}
            <div className="bg-white rounded-lg shadow-sm sm:p-8 mb-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-8 text-center">تتبع حالة الطلب</h2>

                {order.status !== 4 ? (
                    <div className="relative w-full">
                        <div className="absolute start-0 top-5 w-full h-1 bg-gray-200"></div>
                        <div
                            className="absolute start-0 top-5 h-1 bg-primary-500 transition-all duration-700 ease-out"
                            style={{ width: `${(((order.status) / (timelineSteps.length - 1)) * 100)}%` }}
                        ></div>

                        <div className="relative flex justify-between items-start">
                            {timelineSteps.map((step, index) => {
                                const isActive = order.status >= step.status;
                                const isCurrent = order.status === step.status;
                                const date = step.dateField ? formatDate(order[step.dateField]) : null;

                                return (
                                    <div key={index} className="flex flex-col items-center text-center w-1/4 animate-fade-in-up" style={{ animationDelay: `${index * 150}ms` }}>
                                        <div className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-lg sm:text-xl transition-all duration-300
                                        ${isActive ? 'bg-primary-500 text-white shadow-lg' : 'bg-gray-200 text-gray-500'}
                                        ${isCurrent ? 'ring-4 ring-primary-200' : ''}
                                    `}>
                                            {isActive && !isCurrent ? <FaCheck /> : step.icon}
                                        </div>
                                        <div className="mt-3">
                                            <p className={`font-bold text-sm sm:text-base ${isActive ? 'text-gray-800' : 'text-gray-500'}`}>
                                                {step.label}
                                            </p>
                                            {date && (
                                                <p className="text-xs sm:text-sm text-gray-500 mt-1">{date}</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center animate-fade-in">
                        <div className="bg-red-100 p-2 rounded-full me-4">
                            <FaTimes className="text-xl text-red-600" />
                        </div>
                        <div>
                            <div className="font-bold text-base text-red-700">تم إلغاء الطلب</div>
                            <div className="text-sm text-red-600">
                                تم إلغاء هذا الطلب في {formatDate(order.cancellationDate || order.updatedAt)}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
                            <h1 className="text-2xl font-bold">طلب # {order.id}</h1>
                            <span className={`px-3 py-1 rounded-full text-center font-semibold ${statusDisplay[order.status]?.color}`}>
                                {statusDisplay[order.status]?.text}
                            </span>
                        </div>

                        <div className="border-b border-light-200 pb-4 mb-4">
                            <p className="text-light-600 mb-2">تم الطلب في {formatDate(order.orderDate) || 'غير محدد'}</p>
                            {order.shipDate && (
                                <p className="text-light-600 mb-2">تاريخ الشحن: {formatDate(order.shipDate)}</p>
                            )}
                        </div>

                        <h2 className="text-xl font-bold mb-4">المنتجات</h2>
                        <div className="space-y-4">
                            {order?.items?.map((item, i) => {
                                // التحقق مما إذا كان المستخدم قد قام بتقييم المنتج
                                const canReview = order.status === 3 && !hasUserReviewed(item.productId);

                                return (
                                    <div key={i} className="flex flex-col sm:flex-row items-center border-b border-light-100 pb-4 last:border-b-0 gap-4">
                                        <div className="flex items-center flex-1">
                                            <div className="w-16 h-16 bg-light-100 rounded-lg me-4 flex items-center justify-center">
                                                <LazyLoadImage
                                                    src={"https://graduation-project-saif.runasp.net/" + item.productImage || DefaultProductImage}
                                                    alt={item.productName}
                                                    className="w-12 h-12 object-contain"
                                                    onError={(e) => (e.target.src = DefaultProductImage)}
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-medium"><Link to={`/product/${item.productId}`}>{item.productName}</Link></h3>
                                                <p className="text-light-600">الكمية: {item.quantity}</p>
                                                <p className="text-light-600">
                                                    سعر الوحدة: {renderPrice(item.discountedPrice || item.originalPrice || 0, "sm")}
                                                </p>
                                            </div>
                                            <div className="font-bold hidden sm:block">
                                                {renderPrice(item.totalPrice || 0, "lg")}
                                            </div>
                                        </div>

                                        <div className="w-full sm:w-auto flex flex-col items-center gap-3">
                                            <div className="font-bold block sm:hidden">
                                                {renderPrice(item.totalPrice || 0, "lg")}
                                            </div>
                                            {order.status === 3 && (
                                                <button
                                                    onClick={() => handleOpenReviewModal(item)}
                                                    disabled={!canReview}
                                                    className={`w-full sm:w-auto text-sm px-4 py-2 rounded-lg font-semibold transition-colors
                                                        ${canReview ? 'bg-primary-100 text-primary-700 hover:bg-primary-200' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                                >
                                                    {canReview ? 'تقييم المنتج' : 'تم التقييم'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-xl font-bold mb-4">ملخص الطلب</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="font-bold mb-2 flex items-center">
                                    <FaMapMarkerAlt className="me-2" /> عنوان الشحن
                                </h3>
                                <p className="text-light-700">{order.address}</p>
                                {order.phoneNumber && (
                                    <p className="text-light-700 mt-2">هاتف: {order.phoneNumber}</p>
                                )}
                            </div>
                            <div>
                                <h3 className="font-bold mb-2 flex items-center">
                                    <FaCreditCard className="me-2" /> طريقة الدفع
                                </h3>
                                <p className="flex items-center text-light-700">
                                    {getPaymentMethod(order.paymentMethod).icon}
                                    {getPaymentMethod(order.paymentMethod).text}
                                </p>
                                <h3 className="font-bold mt-4 mb-2 flex items-center">
                                    <FaTruck className="me-2" /> طريقة التوصيل
                                </h3>
                                <p className="text-light-700">{order.deliveryMethod || 'لم يتم التحديد بعد'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                        <h2 className="text-xl font-bold mb-4">تفاصيل الفاتورة</h2>
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between">
                                <span>المجموع الفرعي</span>
                                <span>{renderPrice(order.priceBeforeDiscount, "sm")}</span>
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

                        <button
                            onClick={handleDownloadInvoice}
                            disabled={isDownloadingInvoice}
                            className="w-full bg-primary-500 text-white py-2 rounded-lg hover:bg-primary-600 disabled:bg-gray-400 transition-colors mt-4 flex items-center justify-center gap-2"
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

                        {order.status === 1 && (
                            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mt-4">
                                <div className="flex items-center">
                                    <FaTruck className="text-blue-500 text-xl me-2" />
                                    <div>
                                        <h3 className="font-bold">قيد التوصيل</h3>
                                    </div>
                                </div>
                            </div>
                        )}

                        {order.status === 0 && (
                            <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4 mt-4">
                                <div className="flex items-center">
                                    <FaBox className="text-yellow-500 text-xl me-2" />
                                    <div>
                                        <h3 className="font-bold">قيد المعالجة</h3>
                                        <p className="text-sm">جاري تجهيز طلبك، سيتم تحديث الحالة قريباً</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showReviewModal && selectedProductForReview && (
                <AddReviewModal
                    productId={selectedProductForReview.productId}
                    onClose={() => setShowReviewModal(false)}
                    onReviewAdded={handleReviewAdded}
                />
            )}
        </div>
    );
};

export default Order;