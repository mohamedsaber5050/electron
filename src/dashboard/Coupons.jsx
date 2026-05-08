import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaSearch,
    FaSync,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaCheck,
    FaTimes,
    FaInfoCircle,
    FaEye
} from 'react-icons/fa';
import {
    getAllCouponsAsync,
    deleteCouponAsync,
    createCouponAsync,
    updateCouponAsync
} from '../store/slices/couponSlice';
import AddCouponModal from './../dashboardComponents/AddCouponModal';
import EditCouponModal from './../dashboardComponents/EditCouponModal';
import ConfirmationModal from './../dashboardComponents/ConfirmationModal';
import { format } from 'date-fns';
import Pagination from '../components/Pagination';
import { Link } from 'react-router-dom';

const AdminCoupons = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const couponState = useSelector(state => state.coupon);

    // State variables
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [params, setParams] = useState({
        Search: '',
        SortField: 'id',
        SortDescending: true,
        PageNumber: 1,
        PageSize: 10
    });

    useEffect(() => {
        dispatch(getAllCouponsAsync({ token }));
    }, [dispatch, token]);

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        const timer = setTimeout(() => {
            setParams(prev => ({
                ...prev,
                Search: value,
                PageNumber: 1
            }));
        }, 500);
        return () => clearTimeout(timer);
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSort = (key) => {
        setParams(prev => ({
            ...prev,
            SortField: key,
            SortDescending: prev.SortField === key ? !prev.SortDescending : true
        }));
    };

    const handleDelete = () => {
        if (selectedCoupon) {
            dispatch(deleteCouponAsync({ token, id: selectedCoupon.id }));
            setShowDeleteModal(false);
        }
    };

    const handleEdit = (coupon) => {
        setSelectedCoupon(coupon);
        setShowEditModal(true);
    };

    const handleAddSuccess = () => {
        setShowAddModal(false);
        dispatch(getAllCouponsAsync({ token }));
    };

    const handleUpdateSuccess = () => {
        setShowEditModal(false);
        dispatch(getAllCouponsAsync({ token }));
    };

    // Render sort indicator
    const renderSortIcon = (field) => {
        if (params.SortField !== field) {
            return <FaSort className="text-gray-400" />;
        }
        return params.SortDescending ?
            <FaSortDown className="text-primary-500" /> :
            <FaSortUp className="text-primary-500" />;
    };

    // Format date for display
    const formatDate = (dateString) => {
        return format(new Date(dateString), 'dd/MM/yyyy');
    };

    // Get discount type name
    const getDiscountType = (type) => {
        return type === 0 ? 'Percentage' : 'Fixed Amount';
    };

    // Calculate pagination information
    const totalCount = couponState.adminCoupons.length;
    const totalPages = Math.ceil(totalCount / pageSize) || 1;
    const startItem = (currentPage - 1) * pageSize;
    const endItem = Math.min(currentPage * pageSize, totalCount);
    const displayedCoupons = couponState.adminCoupons.slice(startItem, endItem);

    if (couponState.loading.getAll) {
        return (
            <div className="flex justify-center my-8">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-light-50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-light-900">إدارة كوبونات الخصم</h1>
                <div className="flex items-center gap-3">
                    <span className="text-light-600">إجمالي الكوبونات: {totalCount}</span>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="ابحث عن كوبون..."
                            className="w-full ps-10 pe-4 py-2.5 text- border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={searchTerm}
                            onChange={handleSearch}
                        />
                        <FaSearch className="absolute right-3 top-3 text-light-500" />
                    </div>

                    <div>
                        <select
                            className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                        >
                            <option value="5">5 لكل صفحة</option>
                            <option value="10">10 لكل صفحة</option>
                            <option value="20">20 لكل صفحة</option>
                            <option value="50">50 لكل صفحة</option>
                        </select>
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-3">
                        <button
                            onClick={() => dispatch(getAllCouponsAsync({ token }))}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                        >
                            <FaSync />
                            <span>تحديث</span>
                        </button>

                        <button
                            onClick={() => setShowAddModal(true)}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
                        >
                            <FaPlus />
                            <span>إضافة كوبون</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Coupons Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-max">
                        <thead className="bg-light-100 border-b border-light-200">
                            <tr>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">#</th>
                                <th
                                    className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                    onClick={() => handleSort('code')}
                                >
                                    <div className="flex items-center justify-start gap-1">
                                        الكود
                                        {renderSortIcon('code')}
                                    </div>
                                </th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">نوع الخصم</th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">قيمة الخصم</th>
                                <th
                                    className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                    onClick={() => handleSort('validFrom')}
                                >
                                    <div className="flex items-center justify-start gap-1">
                                        يبدأ من
                                        {renderSortIcon('validFrom')}
                                    </div>
                                </th>
                                <th
                                    className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                    onClick={() => handleSort('validTo')}
                                >
                                    <div className="flex items-center justify-start gap-1">
                                        ينتهي في
                                        {renderSortIcon('validTo')}
                                    </div>
                                </th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">الاستخدام</th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">الحالة</th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedCoupons.length > 0 ? (
                                displayedCoupons.map((coupon, index) => (
                                    <tr key={coupon.id} className="border-b border-light-200 hover:bg-light-50">
                                        <td className="py-3 px-4 text-light-600">{startItem + index + 1}</td>
                                        <td className="py-3 px-4 font-medium text-light-800">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono bg-light-100 px-2 py-1 rounded">{coupon.code}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-light-700">{getDiscountType(coupon.discountType)}</td>
                                        <td className="py-3 px-4">
                                            <span className="font-medium text-primary-600">
                                                {coupon.discountType === 0
                                                    ? `${coupon.discountValue}%`
                                                    : `$${coupon.discountValue.toFixed(2)}`}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-light-600 text-sm">{formatDate(coupon.validFrom)}</td>
                                        <td className="py-3 px-4 text-light-600 text-sm">{formatDate(coupon.validTo)}</td>
                                        <td className="py-3 px-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm">
                                                    {coupon.usageCount} / {coupon.maxUsage || '∞'}
                                                </span>
                                                <div className="w-24 h-1.5 bg-light-200 rounded-full overflow-hidden mt-1">
                                                    <div
                                                        className="h-full bg-primary-500"
                                                        style={{
                                                            width: `${Math.min(100, (coupon.usageCount / (coupon.maxUsage || 100)) * 100)}%`
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            {coupon.isActive ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    <FaCheck /> نشط
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                    <FaTimes /> غير نشط
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex gap-2 justify-start">
                                                <Link
                                                    to={`/dashboard/coupons/${coupon.id}`}
                                                    onClick={() => handleEdit(coupon)}
                                                    className="p-2 text-primary-400 hover:text-primary-700"
                                                    title="عرض"
                                                >
                                                    <FaEye />
                                                </Link>
                                                <button
                                                    onClick={() => handleEdit(coupon)}
                                                    className="p-2 text-primary-600 hover:text-primary-800"
                                                    title="تعديل"
                                                >
                                                    <FaEdit />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelectedCoupon(coupon);
                                                        setShowDeleteModal(true);
                                                    }}
                                                    className="p-2 text-red-600 hover:text-red-800"
                                                    title="حذف"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="9" className="py-8 text-center text-light-500">
                                        لا توجد كوبونات متطابقة مع معايير البحث
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {couponState.adminCoupons.length > 0 && (
                    <div className="flex flex-col sm:flex-row justify-between items-center p-4 border-t border-light-200 gap-4">
                        <div className="text-light-600">
                            عرض {startItem + 1} - {endItem}
                            من {totalCount} كوبون
                        </div>

                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                            maxVisiblePages={3}
                        />
                    </div>
                )}
            </div>

            {/* Add Coupon Modal */}
            {showAddModal && (
                <AddCouponModal
                    token={token}
                    onClose={() => setShowAddModal(false)}
                    onSuccess={handleAddSuccess}
                />
            )}

            {/* Edit Coupon Modal */}
            {showEditModal && selectedCoupon && (
                <EditCouponModal
                    token={token}
                    coupon={selectedCoupon}
                    onClose={() => setShowEditModal(false)}
                    onSuccess={handleUpdateSuccess}
                />
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedCoupon && (
                <ConfirmationModal
                    title="حذف الكوبون"
                    message={`هل أنت متأكد أنك تريد حذف الكوبون "${selectedCoupon.code}"؟`}
                    onConfirm={handleDelete}
                    onCancel={() => setShowDeleteModal(false)}
                />
            )}
        </div>
    );
};

export default AdminCoupons;