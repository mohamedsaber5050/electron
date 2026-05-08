import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaBox, FaTruck, FaCheckCircle, FaTimesCircle, FaChevronLeft } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { format } from 'date-fns';
import ar from 'date-fns/locale/ar';
import { getMyOrders } from '../../../store/slices/orderSlice';
import { renderPrice } from '../../../utils/renderPrice';

const OrdersTab = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const orderState = useSelector(state => state.order);
    const [recentOrders, setRecentOrders] = useState([]);
    const [showAll, setShowAll] = useState(false);

    useEffect(() => {
        if (token) {
            dispatch(getMyOrders({
                token,
                params: {
                    pageSize: 10,
                    pageNumber: 1,
                    SortField: 'orderDate',
                    SortDescending: true
                }
            }));
        }
    }, [dispatch, token]);

    useEffect(() => {
        if (orderState.userOrders && orderState.userOrders.length > 0) {
            // Always keep the latest 5 orders
            const latestOrders = orderState.userOrders.slice(0, 5);
            setRecentOrders(latestOrders);
        }
    }, [orderState.userOrders]);

    // Map status codes to display values
    const statusDisplay = {
        0: {
            text: 'قيد المعالجة',
            icon: <FaBox className="ms-1" />,
            color: 'bg-warning-100 text-warning-800'
        },
        1: {
            text: 'قيد التوصيل',
            icon: <FaTruck className="ms-1" />,
            color: 'bg-primary-100 text-primary-800'
        },
        2: {
            text: 'تم التوصيل',
            icon: <FaCheckCircle className="ms-1" />,
            color: 'bg-success-100 text-success-800'
        },
        3: {
            text: 'ملغى',
            icon: <FaTimesCircle className="ms-1" />,
            color: 'bg-danger-100 text-danger-800'
        }
    };

    // Format date to Arabic
    const formatDate = (dateString) => {
        return format(new Date(dateString), 'dd MMMM yyyy', { locale: ar });
    };

    // Orders to display - either all recent or limited to 5
    const displayedOrders = showAll ? recentOrders : recentOrders.slice(0, 5);

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-sm overflow-hidden"
        >
            <div className="p-6 border-b border-light-200 flex justify-between items-center">
                <h2 className="text-xl font-bold">طلباتي الأخيرة</h2>
                {recentOrders.length > 0 && (
                    <Link
                        to="/my-orders"
                        className="text-primary-600 text-sm hover:text-primary-800 flex items-center"
                    >
                        عرض الكل
                        <FaChevronLeft className="mr-1" size={12} />
                    </Link>
                )}
            </div>

            {recentOrders.length === 0 ? (
                <div className="p-8 text-center">
                    <p className="mb-4 text-light-600">ليس لديك أي طلبات سابقة</p>
                    <Link
                        to="/shop"
                        className="inline-block px-6 py-2 rounded-lg text-white bg-primary-600 hover:bg-primary-700 transition-colors"
                    >
                        تصفح المتجر
                    </Link>
                </div>
            ) : (
                <>
                    <div className="divide-y border-light-200">
                        {displayedOrders.map((order) => (
                            <div key={order.id} className="p-6">
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                                    <div className="mb-2 md:mb-0">
                                        <span className="font-medium text-light-700">رقم الطلب:</span>
                                        <span className="ms-2 text-primary-600">#{order.id}</span>
                                    </div>
                                    <div className="text-sm text-light-600">
                                        <span className="font-medium">التاريخ:</span> {formatDate(order.orderDate)}
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                                    <div>
                                        <span className="font-medium text-light-700">الحالة:</span>
                                        <span
                                            className={`px-2 py-1 rounded text-sm ms-2 inline-flex items-center ${statusDisplay[order.status]?.color}`}
                                        >
                                            {statusDisplay[order.status]?.text}
                                            {statusDisplay[order.status]?.icon}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-light-700">طريقة التوصيل:</span>
                                        <span className="ms-2">{order.deliveryMethod || 'لم يتم التحديد'}</span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center">
                                    <div>
                                        <span className="font-medium text-light-700">المجموع قبل الخصم:</span>
                                        <span className="font-bold ms-2">
                                            {renderPrice(order.priceBeforeDiscount, "sm")}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-light-700">المجموع بعد الخصم:</span>
                                        {renderPrice(order.priceAfterDiscount, "base")}
                                    </div>
                                    <Link
                                        to={`/my-orders/${order.id}`}
                                        className="px-4 py-2 border rounded-lg border-primary-600 text-primary-600 hover:bg-primary-50 transition-colors"
                                    >
                                        عرض التفاصيل
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Show More/Less Toggle */}
                    {recentOrders.length > 5 && (
                        <div className="p-4 border-t border-light-200 text-center">
                            <button
                                onClick={() => setShowAll(!showAll)}
                                className="text-primary-600 font-medium hover:text-primary-800 flex items-center justify-center w-full"
                            >
                                {showAll ? 'عرض أقل' : `عرض المزيد (${recentOrders.length - 5})`}
                                <FaChevronLeft
                                    className={`mr-1 transition-transform ${showAll ? 'rotate-90' : '-rotate-90'}`}
                                    size={12}
                                />
                            </button>
                        </div>
                    )}

                    {/* View All Orders Button */}
                    <div className="p-4 border-t border-light-200 text-center">
                        <Link
                            to="/my-orders"
                            className="text-primary-600 font-medium hover:text-primary-800"
                        >
                            عرض جميع الطلبات
                        </Link>
                    </div>
                </>
            )}
        </motion.div>
    );
};

export default OrdersTab;