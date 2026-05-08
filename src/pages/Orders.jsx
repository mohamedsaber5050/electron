import { useState, useEffect } from 'react';
import { FaSearch, FaBox, FaTruck, FaCheckCircle, FaTimesCircle, FaCreditCard, FaQrcode, FaMoneyBillWave, FaCcMastercard, FaCcVisa } from 'react-icons/fa';
import Breadcrumbs from '../components/Breadcrumbs';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { getMyOrders } from '../store/slices/orderSlice';
import { format } from 'date-fns';
import ar from 'date-fns/locale/ar';
import { renderPrice } from '../utils/renderPrice';
import { Link } from 'react-router-dom';
import Pagination from './../components/Pagination';
import { Helmet } from 'react-helmet';

const Orders = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [params, setParams] = useState({
        pageSize: 10,
        pageNumber: 1,
        SortField: 'orderDate',
        SortDescending: true,
        search: '',
    });

    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const { userOrders, paginationData, loading, error } = useSelector((state) => state.order);
    const { totalCount, pageNumber, pageSize } = paginationData || {};

    useEffect(() => {
        if (!token) {
            toast.error('يرجى تسجيل الدخول للوصول إلى طلباتك');
        } else {
            dispatch(getMyOrders({ token, params }));
        }
    }, [dispatch, token, params]);

    // Handle page change
    const handlePageChange = (newPage) => {
        setParams((prev) => ({ ...prev, pageNumber: newPage }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Handle sorting
    const handleSort = (SortField) => {
        setParams((prev) => ({
            ...prev,
            SortField,
            SortDescending: prev.SortField === SortField && prev.SortDescending === false ? true : false,
        }));
    };

    // Map status codes to display values
    const statusDisplay = {
        0: { text: 'معلق', icon: <FaBox className="ms-1" />, color: 'bg-warning-100 text-warning-800' },
        1: { text: 'قيد المعالجة', icon: <FaBox className="ms-1" />, color: 'bg-warning-100 text-warning-800' },
        2: { text: 'قيد الشحن', icon: <FaTruck className="ms-1" />, color: 'bg-primary-100 text-primary-800' },
        3: { text: 'تم التوصيل', icon: <FaCheckCircle className="ms-1" />, color: 'bg-green-100 text-green-800' },
        4: { text: 'ملغى', icon: <FaTimesCircle className="ms-1" />, color: 'bg-red-100 text-red-800' },
    };

    // Get payment method text
    const getPaymentMethod = (method) => {
        switch (method) {
            case 0:
                return { text: 'فيزا', icon: <FaCcVisa className="me-2 text-primary-900" /> };
            case 1:
                return { text: 'مدى', icon: <FaCreditCard className="me-2 text-green-600" /> };
            case 2:
                return { text: 'ماستر كارد', icon: <FaCcMastercard className="me-2 text-red-600" /> };
            case 3:
                return { text: 'الدفع عند التسليم', icon: <FaMoneyBillWave className="me-2 text-green-500" /> };
            case 4:
                return { text: 'محفظة إلكترونية', icon: <FaQrcode className="me-2 text-purple-600" /> };
            default:
                return { text: 'غير معروف', icon: <FaCreditCard className="me-2 text-light-600" /> };
        }
    };

    const orders = userOrders || [];

    const filteredOrders = orders?.filter((order) => {
        const matchesSearch =
            order.id.toString().includes(searchQuery) ||
            order.trackingNumber?.includes(searchQuery) ||
            order.address?.includes(searchQuery);

        const matchesFilter =
            activeFilter === 'all' ||
            (activeFilter === 'pending' && order.status === 0) ||
            (activeFilter === 'processing' && order.status === 1) ||
            (activeFilter === 'shipping' && order.status === 2) ||
            (activeFilter === 'delivered' && order.status === 3) ||
            (activeFilter === 'cancelled' && order.status === 4);

        return matchesSearch && matchesFilter;
    });

    // Format date to Arabic
    const formatDate = (dateString) => {
        return format(new Date(dateString), 'dd MMMM yyyy - hh:mm a', { locale: ar });
    };

    // Calculate total pages
    const totalPages = Math.ceil(totalCount / pageSize) || 1;

    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            <Helmet>
                <title>Electron | طلباتي</title>
                <meta
                    name="description"
                    content="تصفح وتتبع جميع طلباتك من Electron. اعرف حالة الشحن، تفاصيل الفواتير وطرق الدفع بسهولة."
                />
                <meta property="og:title" content="Electron - طلباتي" />
                <meta
                    property="og:description"
                    content="إدارة وتتبع طلباتك من Electron: عرض التفاصيل، حالة الشحن والفواتير في مكان واحد."
                />
                <meta property="og:type" content="website" />
            </Helmet>

            <Breadcrumbs
                items={[
                    { label: 'الرئيسية', href: '/' },
                    { label: 'طلباتي', href: '/my-orders' },
                ]}
                className="mb-6"
            />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h1 className="text-2xl md:text-3xl font-bold">طلباتي</h1>
                <div className="w-full md:w-auto flex gap-3">
                    <div className="relative flex-1 md:w-64">
                        <input
                            type="text"
                            placeholder="ابحث برقم الطلب، التتبع أو العنوان..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setParams((prev) => ({ ...prev, search: e.target.value }));
                            }}
                            className="w-full pe-10 ps-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-400" />
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
                <button
                    onClick={() => setActiveFilter('all')}
                    className={`px-4 py-2 rounded-lg ${activeFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-light-100'}`}
                >
                    الكل
                </button>
                <button
                    onClick={() => setActiveFilter('pending')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeFilter === 'pending' ? 'bg-warning-600 text-white' : 'bg-light-100'}`}
                >
                    <FaBox />
                    معلق
                </button>
                <button
                    onClick={() => setActiveFilter('processing')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeFilter === 'processing' ? 'bg-primary-600 text-white' : 'bg-light-100'}`}
                >
                    <FaBox />
                    قيد المعالجة
                </button>
                <button
                    onClick={() => setActiveFilter('shipping')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeFilter === 'shipping' ? 'bg-secondary-600 text-white' : 'bg-light-100'}`}
                >
                    <FaTruck />
                    قيد الشحن
                </button>
                <button
                    onClick={() => setActiveFilter('delivered')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeFilter === 'delivered' ? 'bg-green-600 text-white' : 'bg-light-100'}`}
                >
                    <FaCheckCircle />
                    تم التوصيل
                </button>
                <button
                    onClick={() => setActiveFilter('cancelled')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeFilter === 'cancelled' ? 'bg-red-600 text-white' : 'bg-light-100'}`}
                >
                    <FaTimesCircle />
                    ملغى
                </button>
            </div>

            {loading ? (
                <div className="text-center py-8">جاري التحميل...</div>
            ) : error ? (
                <div className="text-center py-8 text-red-600">حدث خطأ: {error}</div>
            ) : filteredOrders?.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                    <FaBox className="mx-auto text-light-300 text-4xl mb-4" />
                    <h2 className="text-xl font-medium text-light-700 mb-2">لا توجد طلبات</h2>
                    <p className="text-light-500 mb-6">لم تقم بأي طلبات بعد</p>
                    <Link to="/shop" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg inline-block">
                        تصفح المتجر
                    </Link>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-light-50">
                                <tr>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium cursor-pointer" onClick={() => handleSort('id')}>
                                        رقم الطلب {params.SortField === 'id' && (params.SortDescending ? '↑' : '↓')}
                                    </th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium cursor-pointer" onClick={() => handleSort('orderDate')}>
                                        التاريخ {params.SortField === 'orderDate' && (params.SortDescending ? '↑' : '↓')}
                                    </th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium">طريقة الدفع</th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium cursor-pointer" onClick={() => handleSort('priceBeforeDiscount')}>
                                        المجموع قبل الخصم {params.SortField === 'priceBeforeDiscount' && (params.SortDescending ? '↑' : '↓')}
                                    </th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium cursor-pointer" onClick={() => handleSort('priceAfterDiscount')}>
                                        المجموع بعد الخصم {params.SortField === 'priceAfterDiscount' && (params.SortDescending ? '↑' : '↓')}
                                    </th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium cursor-pointer" onClick={() => handleSort('taxAmount')}>
                                        الضريبة {params.SortField === 'taxAmount' && (params.SortDescending ? '↑' : '↓')}
                                    </th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium cursor-pointer" onClick={() => handleSort('deliveryPrice')}>
                                        تكلفة التوصيل {params.SortField === 'deliveryPrice' && (params.SortDescending ? '↑' : '↓')}
                                    </th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium cursor-pointer" onClick={() => handleSort('finalPrice')}>
                                        السعر النهائي {params.SortField === 'finalPrice' && (params.SortDescending ? '↑' : '↓')}
                                    </th>
                                    <th className="px-6 py-3 text-right text-light-500 font-medium">الحالة</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-light-200">
                                {filteredOrders?.map((order) => (
                                    <tr key={order.id}>
                                        <td className="px-6 py-4 font-medium text-blue-600">
                                            #{order.id}
                                            {order.trackingNumber && (
                                                <div className="text-xs text-light-500 mt-1">تتبع: {order.trackingNumber}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-light-700">{formatDate(order.orderDate)}</td>
                                        <td className="px-6 py-4 flex items-center text-light-700">
                                            {getPaymentMethod(order.paymentMethod).icon}
                                            {getPaymentMethod(order.paymentMethod).text}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.priceBeforeDiscount ? renderPrice(order.priceBeforeDiscount, "sm") : 'نفذت الكمية'}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.priceAfterDiscount ? renderPrice(order.priceAfterDiscount, "sm") : 'نفذت الكمية'}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.taxAmount ? renderPrice(order.taxAmount, "sm") : 'نفذت الكمية'}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.deliveryPrice ? renderPrice(order.deliveryPrice, "sm") : 'نفذت الكمية'}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.finalPrice ? renderPrice(order.finalPrice, "sm") : 'نفذت الكمية'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div
                                                className={`px-3 py-1 rounded-full text-sm flex items-center justify-center gap-1 text-nowrap ${statusDisplay[order.status]?.color}`}
                                            >
                                                {statusDisplay[order.status]?.text}
                                                {statusDisplay[order.status]?.icon}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                to={`/my-orders/${order.id}`}
                                                className="text-blue-600 hover:text-blue-800 font-medium"
                                            >
                                                التفاصيل
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="flex justify-center py-6">
                            <Pagination
                                currentPage={pageNumber}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                                maxVisiblePages={5}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Orders;