import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    FaUsers, FaBox, FaList, FaTags, FaShoppingCart,
    FaImages, FaTicketAlt, FaTruck, FaPercent, FaChartLine,
    FaFire, FaExclamationTriangle, FaFilter, FaCoins
} from 'react-icons/fa';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { registerLocale } from 'react-datepicker';
import ar from 'date-fns/locale/ar';
import {
    getDashboardCountsAsync,
    getTopSellingProductsAsync,
    getCouponUsageStatsAsync,
    getSalesPerDayAsync,
    getLowStockProductsAsync
} from '../store/slices/dashboardSlice';

// Register Chart.js components and Arabic locale for the date picker
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);
registerLocale('ar', ar);

// Helper to format a date as 'YYYY-MM-DD' for the API
const formatDateForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const DashboardHome = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const {
        counts,
        topSellingProducts,
        couponUsageStats,
        salesPerDay,
        lowStockProducts,
        loading,
        error
    } = useSelector(state => state.dashboard);

    // State for date range (default to the last 7 days)
    const [startDate, setStartDate] = useState(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
    const [endDate, setEndDate] = useState(new Date());

    // State for configurable parameters
    const [topSellingLimit, setTopSellingLimit] = useState(5);
    const [lowStockThreshold, setLowStockThreshold] = useState(100);

    // Fetch initial data on component mount
    useEffect(() => {
        if (token) {
            dispatch(getDashboardCountsAsync({ token }));
            dispatch(getCouponUsageStatsAsync({ token }));
        }
    }, [dispatch, token]);

    // Fetch data that depends on user-configurable parameters
    useEffect(() => {
        if (token) {
            dispatch(getTopSellingProductsAsync({ token, params: { top: topSellingLimit } }));
        }
    }, [dispatch, token, topSellingLimit]);

    useEffect(() => {
        if (token) {
            dispatch(getLowStockProductsAsync({ token, params: { LowStock: lowStockThreshold } }));
        }
    }, [dispatch, token, lowStockThreshold]);

    // Fetch sales per day when the date range changes
    useEffect(() => {
        if (token && startDate && endDate) {
            const formattedStartDate = formatDateForAPI(startDate);
            const formattedEndDate = formatDateForAPI(endDate);

            dispatch(getSalesPerDayAsync({
                token,
                params: { startDate: formattedStartDate, endDate: formattedEndDate }
            }));
        }
    }, [dispatch, token, startDate, endDate]);

    // Helper to format currency
    const formatCurrency = (amount) => new Intl.NumberFormat('ar-EG', {
        style: 'currency',
        currency: 'SAR'
    }).format(amount || 0);

    // Prepare data for the sales chart
    const salesChartData = {
        labels: salesPerDay?.items.map(day => new Date(day.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })) || [],
        datasets: [{
            label: 'المبيعات',
            data: salesPerDay?.items.map(day => day.totalSales) || [],
            borderColor: '#f97316',
            backgroundColor: 'rgba(249, 115, 22, 0.1)',
            tension: 0.3,
            fill: true,
        }],
    };

    const salesChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { grid: { display: false } },
            y: {
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { callback: (value) => formatCurrency(value) }
            }
        },
        interaction: {
            intersect: false,
            mode: 'index',
        },
    };

    const summaryItems = [
        { title: "المستخدمين", value: counts.users, icon: <FaUsers size={22} /> },
        { title: "المنتجات", value: counts.products, icon: <FaBox size={22} /> },
        { title: "الفئات", value: counts.categories, icon: <FaList size={22} /> },
        { title: "العلامات التجارية", value: counts.brands, icon: <FaTags size={22} /> },
        { title: "الطلبات", value: counts.orders, icon: <FaShoppingCart size={22} /> },
        { title: "اللافتات", value: counts.banners, icon: <FaImages size={22} /> },
        { title: "الكوبونات", value: counts.coupons, icon: <FaTicketAlt size={22} /> },
        { title: "طرق التوصيل", value: counts.deliveryMethods, icon: <FaTruck size={22} /> },
        // { title: "المنتجات المخفضة", value: counts.discountedProducts, icon: <FaPercent size={22} /> },
    ];

    return (
        <div className="container mx-auto px-4 py-6">
            <h1 className="text-2xl font-bold text-light-900 mb-6">لوحة التحكم</h1>

            {/* Summary Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-5 mb-8">
                {summaryItems.map((item, index) => (
                    <div key={index} className="bg-white rounded-xl shadow-sm p-5 flex items-center border border-light-200">
                        <div className="p-3 rounded-lg me-4 bg-light-50 text-primary-600">
                            {item.icon}
                        </div>
                        <div>
                            <p className="text-light-600 text-sm">{item.title}</p>
                            <div className="text-2xl font-bold text-light-900">
                                {loading.counts ? (
                                    <div className="h-8 w-16 bg-light-200 rounded animate-pulse"></div>
                                ) : (
                                    item.value ?? 0
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Sales Chart Section */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-light-200">
                <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
                    <h2 className="text-lg font-bold text-light-900 flex items-center">
                        <FaChartLine className="me-2 text-primary-600" />
                        ملخص المبيعات
                    </h2>
                    <div className="flex items-center gap-2">
                        <FaFilter className="text-light-500" />
                        <DatePicker
                            selected={startDate}
                            onChange={(dates) => {
                                const [start, end] = dates;
                                setStartDate(start);
                                setEndDate(end);
                            }}
                            startDate={startDate}
                            endDate={endDate}
                            selectsRange
                            dateFormat="yyyy/MM/dd"
                            locale="ar"
                            className="border border-light-300 rounded-lg px-3 py-1.5 text-sm w-48"
                            placeholderText="حدد نطاق التاريخ"
                        />
                    </div>
                </div>

                {loading.salesPerDay ? (
                    <div className="h-72 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
                    </div>
                ) : error.salesPerDay ? (
                    <div className="h-72 flex items-center justify-center text-danger-600">{error.salesPerDay}</div>
                ) : !salesPerDay || salesPerDay.items.length === 0 ? (
                    <div className="h-72 flex items-center justify-center text-light-600">لا توجد بيانات للمبيعات في النطاق المحدد.</div>
                ) : (
                    <>
                        <div className="h-72">
                            <Line data={salesChartData} options={salesChartOptions} />
                        </div>
                        <div className="mt-4 pt-4 border-t border-light-200 flex justify-between items-center">
                            <span className="text-light-600 font-medium">إجمالي المبيعات للفترة</span>
                            <span className="text-xl font-bold text-success-600">
                                {formatCurrency(salesPerDay.items.reduce((total, day) => total + day.totalSales, 0))}
                            </span>
                        </div>
                    </>
                )}
            </div>

            {/* Other Data Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Coupon Usage */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-light-200">
                    <h2 className="text-lg font-bold text-light-900 flex items-center mb-5">
                        <FaCoins className="me-2 text-success-600" />
                        إحصائيات استخدام الكوبونات
                    </h2>
                    {loading.couponUsage ? (
                        <div className="space-y-3">
                            {[...Array(3)].map((_, i) => <div key={i} className="h-12 bg-light-200 rounded animate-pulse"></div>)}
                        </div>
                    ) : error.couponUsage ? (
                        <div className="h-40 flex items-center justify-center text-danger-600">{error.couponUsage}</div>
                    ) : couponUsageStats.length === 0 ? (
                        <div className="h-40 flex items-center justify-center text-light-600">لا توجد بيانات.</div>
                    ) : (
                        <div className="space-y-3">
                            {couponUsageStats.map((coupon) => (
                                <div key={coupon.couponId} className="flex items-center justify-between p-3 border-b border-light-200 last:border-0">
                                    <p className="font-medium text-light-800">{coupon.couponCode}</p>
                                    <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm">{coupon.usageCount} استخدام</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Top Selling Products */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-light-200">
                    <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
                        <h2 className="text-lg font-bold text-light-900 flex items-center">
                            <FaFire className="me-2 text-warning-600" />
                            أعلى المنتجات مبيعاً
                        </h2>
                        <select value={topSellingLimit} onChange={(e) => setTopSellingLimit(Number(e.target.value))} className="border border-light-300 rounded-lg px-3 py-1.5 text-sm">
                            <option value={5}>أعلى 5</option>
                            <option value={10}>أعلى 10</option>
                            <option value={20}>أعلى 20</option>
                        </select>
                    </div>
                    {loading.topSelling ? (
                        <div className="space-y-3">
                            {[...Array(topSellingLimit)].map((_, i) => <div key={i} className="h-10 bg-light-200 rounded animate-pulse"></div>)}
                        </div>
                    ) : error.topSelling ? (
                        <div className="h-40 flex items-center justify-center text-danger-600">{error.topSelling}</div>
                    ) : topSellingProducts.length === 0 ? (
                        <div className="h-40 flex items-center justify-center text-light-600">لا توجد بيانات.</div>
                    ) : (
                        <div className="space-y-3">
                            {topSellingProducts.map((product, index) => (
                                <div key={product.productId} className="flex items-center justify-between p-2 border-b border-light-200 last:border-0">
                                    <span className="font-medium text-light-800">#{index + 1} {product.productName}</span>
                                    <span className="bg-success-100 text-success-800 px-2 py-1 rounded text-sm">{product.quantitySold} مبيع</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Low Stock Products */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-light-200">
                <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
                    <h2 className="text-lg font-bold text-light-900 flex items-center">
                        <FaExclamationTriangle className="me-2 text-danger-600" />
                        منتجات على وشك النفاذ
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-light-600">الحد الأدنى:</span>
                        <input type="number" min="1" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(Number(e.target.value))} className="border border-light-300 rounded-lg px-3 py-1.5 text-sm w-24" />
                    </div>
                </div>
                {loading.lowStock ? (
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-light-200 rounded animate-pulse"></div>)}
                    </div>
                ) : error.lowStock ? (
                    <div className="h-40 flex items-center justify-center text-danger-600">{error.lowStock}</div>
                ) : lowStockProducts.length === 0 ? (
                    <div className="h-40 flex items-center justify-center text-light-600">لا توجد منتجات قليلة المخزون.</div>
                ) : (
                    <div className="space-y-3">
                        {lowStockProducts.map((product, i) => (
                            <div key={i} className="flex items-center justify-between p-3 border-b border-light-200 last:border-0">
                                <span className="font-medium text-light-800">{product.name}</span>
                                <span className={`px-3 py-1 rounded-full text-sm ${product.stockQuantity <= 20 ? 'bg-danger-100 text-danger-800' : 'bg-warning-100 text-warning-800'}`}>
                                    {product.stockQuantity} متبقي
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardHome;
