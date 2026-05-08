// src/components/DashOrders.jsx - Improved Version with Modern Filter Section

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getAllOrders, toggleIsPaid, updateOrderStatus } from '../store/slices/orderSlice';
import { useNavigate } from 'react-router-dom';
import Pagination from './../components/Pagination';
import { FaCalendarAlt, FaCcMastercard, FaCcVisa, FaCheckCircle, FaCreditCard, FaEye, FaFilter, FaMoneyBillWave, FaQrcode, FaSearch, FaSort, FaSortDown, FaSortUp, FaTimesCircle, FaTruck } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import { format } from 'date-fns';
import { renderPrice } from '../utils/renderPrice';

const DashOrders = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { token } = useSelector(state => state.auth);
    const orderState = useSelector(state => state.order);

    // State variables
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [paymentFilter, setPaymentFilter] = useState('all');
    const [sortConfig, setSortConfig] = useState({ key: 'orderDate', direction: 'desc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isPaidFilter, setIsPaidFilter] = useState('all');
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [showFilters, setShowFilters] = useState(false); // New state for filter visibility
    const [togglingOrders, setTogglingOrders] = useState({}); // Track loading state for each order
    // Fetch orders on component mount and when filters change
    useEffect(() => {
        const formattedStartDate = startDate ? format(startDate, "yyyy-MM-dd'T'HH:mm:ss") : null;
        const formattedEndDate = endDate ? format(endDate, "yyyy-MM-dd'T'HH:mm:ss") : null;

        const params = {
            pageNumber: currentPage,
            pageSize: pageSize,
            ...(searchTerm && { search: searchTerm }),
            ...(statusFilter !== 'all' && { status: statusFilter }),
            ...(paymentFilter !== 'all' && { paymentMethod: paymentFilter }),
            ...(sortConfig !== 'all' && { SortField: sortConfig.key, SortDescending: sortConfig.direction == "desc" ? true : false }),
            ...(isPaidFilter !== 'all' && { isPaid: isPaidFilter }),
            ...(formattedStartDate && { startDate: formattedStartDate }),
            ...(formattedEndDate && { endDate: formattedEndDate })
        };

        dispatch(getAllOrders({ token, params }));
    }, [dispatch, token, currentPage, pageSize, searchTerm, statusFilter, paymentFilter, isPaidFilter, sortConfig, startDate, endDate]);

    // Handle sorting
    const handleSort = (key) => {
        let direction = 'desc';
        if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = 'asc';
        }
        setSortConfig({ key, direction });
    };

    // Navigate to order details page
    const viewOrderDetails = (orderId) => {
        navigate(`/dashboard/orders/${orderId}`);
    };

    // Handle status update
    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await dispatch(updateOrderStatus({
                token,
                body: {
                    orderId,
                    status: parseInt(newStatus)
                }
            })).unwrap();

            const params = {
                pageNumber: currentPage,
                pageSize: pageSize,
                ...(searchTerm && { search: searchTerm }),
                ...(statusFilter !== 'all' && { status: statusFilter }),
                ...(paymentFilter !== 'all' && { paymentMethod: paymentFilter }),
                ...(sortConfig !== 'all' && { SortField: sortConfig.key, SortDescending: sortConfig.direction == "desc" ? true : false }),
                ...(isPaidFilter !== 'all' && { isPaid: isPaidFilter })
            };
            dispatch(getAllOrders({ token, params }));
        } catch (error) {
            console.error('Failed to update order status:', error);
        }
    };

    // Handler لتغيير حالة الدفع (نفس المنطق مع تحسينات بسيطة)
    const handleTogglePaymentStatus = async (orderId) => {
        try {
            setTogglingOrders(prev => ({ ...prev, [orderId]: true }));
            await dispatch(toggleIsPaid({ token, id: orderId })).unwrap();
            const params = {
                pageNumber: currentPage,
                pageSize: pageSize,
                ...(searchTerm && { search: searchTerm }),
                ...(statusFilter !== 'all' && { status: statusFilter }),
                ...(paymentFilter !== 'all' && { paymentMethod: paymentFilter }),
                ...(sortConfig !== 'all' && { SortField: sortConfig.key, SortDescending: sortConfig.direction === "desc" }),
                ...(isPaidFilter !== 'all' && { isPaid: isPaidFilter }),
                ...(startDate && { startDate: format(startDate, "yyyy-MM-dd'T'HH:mm:ss") }),
                ...(endDate && { endDate: format(endDate, "yyyy-MM-dd'T'HH:mm:ss") })
            };
            dispatch(getAllOrders({ token, params }));
        } catch (error) {
            console.error('Failed to toggle payment status:', error);
        } finally {
            setTogglingOrders(prev => ({ ...prev, [orderId]: false }));
        }
    };

    // Get status badge
    const getStatusBadge = (status) => {
        switch (status) {
            case 0:
                return { text: 'معلق', color: 'bg-warning-100 text-warning-800' };
            case 1:
                return { text: 'قيد المعالجة', color: 'bg-primary-100 text-primary-800' };
            case 2:
                return { text: 'تم الشحن', color: 'bg-indigo-100 text-indigo-800' };
            case 3:
                return { text: 'تم التسليم', color: 'bg-success-100 text-success-800' };
            case 4:
                return { text: 'ملغى', color: 'bg-danger-100 text-danger-800' };
            default:
                return { text: 'غير معروف', color: 'bg-gray-100 text-gray-800' };
        }
    };

    // Get payment method text
    const getPaymentMethod = (method) => {
        switch (method) {
            case 0:
                return {
                    text: 'فيزا',
                    icon: <FaCcVisa className="me-2 text-primary-900" />
                };
            case 1:
                return {
                    text: 'مدى',
                    icon: <FaCreditCard className="me-2 text-success-600" />
                };
            case 2:
                return {
                    text: 'ماستر كارد',
                    icon: <FaCcMastercard className="me-2 text-danger-600" />
                };
            case 3:
                return {
                    text: 'الدفع عند التسليم',
                    icon: <FaMoneyBillWave className="me-2 text-success-500" />
                };
            case 4:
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
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Calculate total pages
    const totalPages = Math.ceil(orderState.paginationData?.totalCount / pageSize) || 1;

    // Calculate pagination information
    const totalCount = orderState.paginationData?.totalCount || 0;
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, totalCount);

    return (
        <div className="p-6 min-h-screen">
            {/* Header Section */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">إدارة الطلبات</h1>
                    <p className="text-gray-600">إدارة ومتابعة جميع طلبات العملاء</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-white rounded-xl px-6 py-3 shadow-sm border border-gray-100">
                        <span className="text-sm text-gray-600">إجمالي الطلبات</span>
                        <div className="text-2xl font-bold text-primary-600">
                            {orderState.paginationData?.totalCount || 0}
                        </div>
                    </div>
                </div>
            </div>

            {/* Compact Filter Bar - Always Visible */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap items-center gap-4">
                {/* Search Input */}
                <div className="flex-1 min-w-[200px]">
                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="ابحث باسم العميل أو البريد الإلكتروني..."
                            className="w-full ps-12 pe-4 py-3 text-gray-800 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-300 placeholder-gray-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <FaSearch className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors duration-200" />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors duration-200"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {/* Items Per Page Selector */}
                <div className="w-full sm:w-auto">
                    <div className="relative">
                        <select
                            className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-300 appearance-none cursor-pointer"
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                        >
                            <option value="5">5 لكل صفحة</option>
                            <option value="10">10 لكل صفحة</option>
                            <option value="20">20 لكل صفحة</option>
                            <option value="50">50 لكل صفحة</option>
                        </select>
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Toggle Filters Button */}
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200"
                >
                    <FaFilter />
                    {showFilters ? 'إخفاء الفلاتر' : 'عرض الفلاتر'}
                    {/* Show badge if any filters are active */}
                    {(statusFilter !== 'all' || paymentFilter !== 'all' || isPaidFilter !== 'all' || startDate || endDate) && (
                        <span className="bg-primary-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                            {[statusFilter !== 'all', paymentFilter !== 'all', isPaidFilter !== 'all', startDate, endDate].filter(Boolean).length}
                        </span>
                    )}
                </button>
            </div>

            {/* Active Filters Display - Always visible if filters active */}
            {(searchTerm || statusFilter !== 'all' || paymentFilter !== 'all' || isPaidFilter !== 'all' || startDate || endDate) && (
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <h5 className="text-sm font-semibold text-gray-700">الفلاتر المطبقة:</h5>
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setStatusFilter('all');
                                setPaymentFilter('all');
                                setIsPaidFilter('all');
                                setStartDate(null);
                                setEndDate(null);
                            }}
                            className="text-sm text-red-600 hover:text-red-800 font-medium transition-colors duration-200"
                        >
                            مسح جميع الفلاتر
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {searchTerm && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                                البحث: {searchTerm}
                                <button onClick={() => setSearchTerm('')} className="text-primary-600 hover:text-primary-800">✕</button>
                            </span>
                        )}
                        {statusFilter !== 'all' && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                                الحالة: {getStatusBadge(parseInt(statusFilter)).text}
                                <button onClick={() => setStatusFilter('all')} className="text-green-600 hover:text-green-800">✕</button>
                            </span>
                        )}
                        {paymentFilter !== 'all' && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                الدفع: {getPaymentMethod(parseInt(paymentFilter)).text}
                                <button onClick={() => setPaymentFilter('all')} className="text-blue-600 hover:text-blue-800">✕</button>
                            </span>
                        )}
                        {isPaidFilter !== 'all' && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                                حالة الدفع: {isPaidFilter === 'true' ? 'مدفوع' : 'غير مدفوع'}
                                <button onClick={() => setIsPaidFilter('all')} className="text-yellow-600 hover:text-yellow-800">✕</button>
                            </span>
                        )}
                        {startDate && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                                من: {format(startDate, 'dd/MM/yyyy')}
                                <button onClick={() => setStartDate(null)} className="text-purple-600 hover:text-purple-800">✕</button>
                            </span>
                        )}
                        {endDate && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                                إلى: {format(endDate, 'dd/MM/yyyy')}
                                <button onClick={() => setEndDate(null)} className="text-purple-600 hover:text-purple-800">✕</button>
                            </span>
                        )}
                    </div>
                </div>
            )}
            {showFilters && (
                <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
                    {/* Filter Header - Simplified */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                            <FaFilter className="text-white text-lg" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">خيارات التصفية المتقدمة</h3>
                            <p className="text-sm text-gray-500">استخدم الفلاتر للعثور على الطلبات بسرعة</p>
                        </div>
                    </div>

                    {/* Status and Payment Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Order Status Filter */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                <FaTruck className="text-primary-500" />
                                حالة الطلب
                            </label>
                            <div className="relative">
                                <select
                                    className="w-full px-4 py-4 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-300 appearance-none cursor-pointer"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                >
                                    <option value="all">جميع الحالات</option>
                                    <option value="0">⏳ معلق</option>
                                    <option value="1">🔄 قيد المعالجة</option>
                                    <option value="2">🚚 تم الشحن</option>
                                    <option value="3">✅ تم التسليم</option>
                                    <option value="4">❌ ملغى</option>
                                </select>
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method Filter */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                <FaCreditCard className="text-primary-500" />
                                طريقة الدفع
                            </label>
                            <div className="relative">
                                <select
                                    className="w-full px-4 py-4 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-300 appearance-none cursor-pointer"
                                    value={paymentFilter}
                                    onChange={(e) => setPaymentFilter(e.target.value)}
                                >
                                    <option value="all">جميع الطرق</option>
                                    <option value="0">💳 فيزا</option>
                                    <option value="1">🏦 مدى</option>
                                    <option value="2">💳 ماستر كارد</option>
                                    <option value="3">💰 دفع عند التسليم</option>
                                </select>
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Payment Status Filter */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                <FaMoneyBillWave className="text-primary-500" />
                                حالة الدفع
                            </label>
                            <div className="relative">
                                <select
                                    className="w-full px-4 py-4 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 transition-all duration-300 appearance-none cursor-pointer"
                                    value={isPaidFilter}
                                    onChange={(e) => setIsPaidFilter(e.target.value)}
                                >
                                    <option value="all">جميع حالات الدفع</option>
                                    <option value="true">✅ مدفوع</option>
                                    <option value="false">⏳ غير مدفوع</option>
                                </select>
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Date Range Section */}
                    <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                        <div className="flex items-center gap-3 mb-4">
                            <FaCalendarAlt className="text-blue-600 text-lg" />
                            <h4 className="text-lg font-semibold text-gray-800">فلتر التاريخ</h4>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Start Date */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">من تاريخ</label>
                                <div className="relative">
                                    <DatePicker
                                        selected={startDate}
                                        onChange={date => setStartDate(date)}
                                        selectsStart
                                        startDate={startDate}
                                        endDate={endDate}
                                        placeholderText="اختر تاريخ البدء"
                                        className="w-full px-4 py-4 bg-white border-2 border-blue-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300"
                                        locale="ar"
                                        dateFormat="dd/MM/yyyy"
                                        isClearable
                                    />
                                </div>
                            </div>

                            {/* End Date */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">إلى تاريخ</label>
                                <div className="relative">
                                    <DatePicker
                                        selected={endDate}
                                        onChange={date => setEndDate(date)}
                                        selectsEnd
                                        startDate={startDate}
                                        endDate={endDate}
                                        minDate={startDate}
                                        placeholderText="اختر تاريخ الانتهاء"
                                        className="w-full px-4 py-4 bg-white border-2 border-blue-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300"
                                        locale="ar"
                                        dateFormat="dd/MM/yyyy"
                                        isClearable
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Date Range Quick Actions */}
                        <div className="flex flex-wrap gap-2 mt-4">
                            <button
                                onClick={() => {
                                    const today = new Date();
                                    const yesterday = new Date(today);
                                    yesterday.setDate(today.getDate() - 1);
                                    setStartDate(yesterday);
                                    setEndDate(today);
                                }}
                                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                            >
                                اليوم
                            </button>
                            <button
                                onClick={() => {
                                    const today = new Date();
                                    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                                    setStartDate(lastWeek);
                                    setEndDate(today);
                                }}
                                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                            >
                                آخر أسبوع
                            </button>
                            <button
                                onClick={() => {
                                    const today = new Date();
                                    const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                                    setStartDate(lastMonth);
                                    setEndDate(today);
                                }}
                                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                            >
                                آخر شهر
                            </button>
                            <button
                                onClick={() => {
                                    const today = new Date();
                                    const lastMonth = new Date(today.getTime() - 6 * 30 * 24 * 60 * 60 * 1000);
                                    setStartDate(lastMonth);
                                    setEndDate(today);
                                }}
                                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
                            >
                                آخر 6 شهور
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Loading state */}
            {orderState.isLoading && (
                <div className="flex justify-center my-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
                </div>
            )}

            {/* Orders Table */}
            {!orderState.isLoading && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-light-100 border-b border-light-200">
                                <tr>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">#</th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                        onClick={() => handleSort('id')}
                                    >
                                        <div className="flex items-center justify-start gap-1">
                                            رقم الطلب
                                            {sortConfig.key === 'id' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : <FaSort className="text-light-400" />}
                                        </div>
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">العميل</th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                        onClick={() => handleSort('orderDate')}
                                    >
                                        <div className="flex items-center justify-start gap-1">
                                            تاريخ الطلب
                                            {sortConfig.key === 'orderDate' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : <FaSort className="text-light-400" />}
                                        </div>
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">طريقة الدفع</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">طريقة التوصيل</th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                        onClick={() => handleSort('priceBeforeDiscount')}
                                    >
                                        <div className="flex items-center justify-start gap-1">
                                            المبلغ قبل الخصم
                                            {sortConfig.key === 'priceBeforeDiscount' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : <FaSort className="text-light-400" />}
                                        </div>
                                    </th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                        onClick={() => handleSort('totalPrice')}
                                    >
                                        <div className="flex items-center justify-start gap-1">
                                            المبلغ بعد الخصم
                                            {sortConfig.key === 'totalPrice' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : <FaSort className="text-light-400" />}
                                        </div>
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الضريبة</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">تكلفة التوصيل</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">السعر النهائي</th>                                    <th className="py-3 px-4 text-start font-semibold text-light-700">حالة الدفع</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">حالة الطلب</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orderState.orders?.map((order, index) => (
                                    <tr key={order.id} className="border-b border-light-100 hover:bg-light-50">
                                        <td className="py-3 px-4 text-light-700">
                                            {(currentPage - 1) * pageSize + index + 1}
                                        </td>
                                        <td className="py-3 px-4 text-light-900 font-medium">
                                            #{order.id}
                                        </td>
                                        <td className="py-3 px-4 text-light-900 font-medium">
                                            <div className="flex flex-col">
                                                <p className='text-sm font-semibold text-light-700'>{order.firstName + " " + order.lastName}</p>
                                                <p className='text-xs text-light-600'>{order.email}</p>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-light-700">
                                            {formatDate(order.orderDate)}
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center">
                                                {getPaymentMethod(order.paymentMethod).icon}
                                                <span className="text-light-700">
                                                    {getPaymentMethod(order.paymentMethod).text}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-light-700">
                                            {order.deliveryMethod === 0 ? 'توصيل منزلي' : 'استلام من المتجر'}
                                        </td>
                                        <td className="py-3 px-4 text-light-900 font-medium">
                                            {renderPrice(order.priceBeforeDiscount, "sm")}
                                        </td>
                                        <td className="py-3 px-4 text-light-900 font-bold">
                                            {renderPrice(order.priceAfterDiscount, "sm")}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.taxAmount
                                                ? renderPrice(order.taxAmount, "sm")
                                                : 'نفذت الكمية'}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.deliveryPrice
                                                ? renderPrice(order.deliveryPrice, "sm")
                                                : 'نفذت الكمية'}
                                        </td>
                                        <td className="px-6 py-4 font-bold">
                                            {order.finalPrice
                                                ? renderPrice(order.finalPrice, "sm")
                                                : 'نفذت الكمية'}
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-2">
                                                {/* <span className={`px-3 py-1 text-nowrap rounded-full text-xs font-medium ${order.isPaid ? 'bg-success-100 text-success-800' : 'bg-warning-100 text-warning-800'}`}>
                                                    {order.isPaid ? 'مدفوع' : 'غير مدفوع'}
                                                </span> */}
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={order.isPaid}
                                                        onChange={() => handleTogglePaymentStatus(order.id)}
                                                        disabled={togglingOrders[order.id]}
                                                        className="sr-only peer"
                                                    />
                                                    <div className={`w-11 h-6 bg-gray-200 rounded-full peer ${togglingOrders[order.id] ? 'opacity-50 cursor-not-allowed' : ''} ${order.isPaid ? 'bg-primary-500' : 'bg-danger-500'} transition-all duration-300`}>
                                                        <div className={`absolute top-0.5 left-[2px] bg-white w-5 h-5 rounded-full transition-transform duration-300 ${order.isPaid ? 'translate-x-5' : 'translate-x-0'}`} />
                                                    </div>
                                                    {togglingOrders[order.id] && (
                                                        <div className="absolute inset-0 flex items-center justify-center">
                                                            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                                                        </div>
                                                    )}
                                                </label>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                                className={`px-3 py-1 rounded-full text-xs font-medium border-0 focus:outline-none focus:ring-2 focus:ring-primary-500 ${getStatusBadge(order.status).color}`}
                                            >
                                                <option value="0">معلق</option>
                                                <option value="1">قيد المعالجة</option>
                                                <option value="2">تم الشحن</option>
                                                <option value="3">تم التسليم</option>
                                                <option value="4">ملغى</option>
                                            </select>
                                        </td>
                                        <td className="py-3 px-4">
                                            <button
                                                onClick={() => viewOrderDetails(order.id)}
                                                className="flex items-center gap-2 px-3 py-1 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition-colors duration-200"
                                            >
                                                <FaEye />
                                                عرض
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {totalCount > 0 && (
                        <div className="flex justify-between items-center p-4 border-t border-light-200">
                            <div className="text-light-600">
                                عرض {startItem} - {endItem} من {totalCount}
                            </div>

                            {/* 3. استخدام مكون Pagination */}
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                                maxVisiblePages={3}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DashOrders;

