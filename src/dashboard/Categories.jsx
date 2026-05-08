// src/pages/AdminCategories.jsx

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
    FaSortDown
} from 'react-icons/fa';
import { getAllCategoriesAsync, deleteCategoryAsync } from '../store/slices/categorySlice';
import AddCategoryModal from '../dashboardComponents/AddCategoryModal';
import EditCategoryModal from '../dashboardComponents/EditCategoryModal';
import ConfirmationModal from '../dashboardComponents/ConfirmationModal';
import Pagination from '../components/Pagination'; // 1. استيراد المكون
import noImage from '../assets/no-cat.png';

const AdminCategories = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const catState = useSelector(state => state.category);

    // State variables
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [params, setParams] = useState({
        Search: '',
        SortField: 'id',
        SortDescending: true,
        PageNumber: 1,
        PageSize: 10
    });

    useEffect(() => {
        dispatch(getAllCategoriesAsync({ token, params }));
    }, [dispatch, token, params]);

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        // Debounce search to avoid excessive API calls
        const timer = setTimeout(() => {
            setParams(prev => ({
                ...prev,
                Search: value,
                PageNumber: 1 // Reset to first page on new search
            }));
        }, 500);
        return () => clearTimeout(timer);
    };

    // 2. تحديث دالة تغيير الصفحة
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setParams(prev => ({ ...prev, PageNumber: newPage }));
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSort = (key) => {
        setParams(prev => ({
            ...prev,
            SortField: key,
            SortDescending: prev.SortField === key ? !prev.SortDescending : true
        }));
    };

    const refreshCategories = () => {
        dispatch(getAllCategoriesAsync({ token, params }));
    };

    const handleDelete = () => {
        if (selectedCategory) {
            dispatch(deleteCategoryAsync({ token, id: selectedCategory.id }))
                .unwrap()
                .then(() => {
                    refreshCategories(); // Refresh on success
                })
                .catch(error => console.error("Failed to delete category:", error))
                .finally(() => {
                    setShowDeleteModal(false);
                    setSelectedCategory(null);
                });
        }
    };

    const handleEdit = (category) => {
        setSelectedCategory(category);
        setShowEditModal(true);
    };

    // Calculate pagination info
    const totalCount = catState.paginationData?.totalCount || 0;
    const totalPages = Math.ceil(totalCount / params.PageSize) || 1;
    const startItem = (params.PageNumber - 1) * params.PageSize + 1;
    const endItem = Math.min(params.PageNumber * params.PageSize, totalCount);

    const renderSortIcon = (field) => {
        if (params.SortField !== field) return <FaSort className="text-gray-400" />;
        return params.SortDescending ? <FaSortDown /> : <FaSortUp />;
    };

    if (catState.isLoading && !catState.categories.length) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-light-50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-light-900">إدارة التصنيفات</h1>
                <span className="text-light-600">الإجمالي: {totalCount}</span>
            </div>

            {/* Search and Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="relative lg:col-span-2">
                        <input
                            type="text"
                            placeholder="ابحث عن تصنيف..."
                            className="w-full ps-10 pe-4 py-2.5 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={searchTerm}
                            onChange={handleSearch}
                        />
                        <FaSearch className="absolute right-3 top-3 text-light-500" />
                    </div>
                    <div>
                        <select
                            className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={params.PageSize}
                            onChange={(e) => setParams(prev => ({ ...prev, PageSize: Number(e.target.value), PageNumber: 1 }))}
                        >
                            <option value="5">5 لكل صفحة</option>
                            <option value="10">10 لكل صفحة</option>
                            <option value="20">20 لكل صفحة</option>
                            <option value="50">50 لكل صفحة</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-3">
                        <button
                            onClick={refreshCategories}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                        >
                            <FaSync />
                        </button>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
                        >
                            <FaPlus />
                            <span>إضافة</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Categories Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        {/* ... thead remains the same ... */}
                        <thead className="bg-light-100 border-b border-light-200">
                            <tr>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">#</th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">الصورة</th>
                                <th
                                    className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                    onClick={() => handleSort('Name')}
                                >
                                    <div className="flex items-center justify-start gap-1">
                                        الاسم
                                        {renderSortIcon('Name')}
                                    </div>
                                </th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">الوصف</th>
                                <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {catState.categories.length > 0 ? (
                                catState.categories.map((category, index) => (
                                    <tr key={category.id} className="border-b border-light-200 hover:bg-light-50">
                                        <td className="py-3 px-4 text-light-600">{startItem + index}</td>
                                        <td className="py-3 px-4">
                                            <img
                                                src={`https://graduation-project-saif.runasp.net/${category.imageUrl}`}
                                                alt={category.name}
                                                className="w-12 h-12 rounded-lg object-contain"
                                                onError={(e) => { e.target.src = noImage; }}
                                            />
                                        </td>
                                        <td className="py-3 px-4 font-medium text-light-800">{category.name}</td>
                                        <td className="py-3 px-4 text-light-600 max-w-xs truncate">
                                            {category.description || '—'}
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex gap-2 justify-start">
                                                <button onClick={() => handleEdit(category)} className="p-2 text-blue-600 hover:text-blue-800" title="تعديل"><FaEdit /></button>
                                                <button onClick={() => { setSelectedCategory(category); setShowDeleteModal(true); }} className="p-2 text-red-600 hover:text-red-800" title="حذف"><FaTrash /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-light-500">
                                        لا توجد تصنيفات تطابق البحث.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* === START: Pagination Block Updated === */}
                {totalCount > 0 && (
                    <div className="flex justify-between items-center p-4 border-t border-light-200">
                        <div className="text-light-600">
                            عرض {startItem} - {endItem} من {totalCount}
                        </div>

                        {/* 3. استخدام مكون Pagination */}
                        <Pagination
                            currentPage={params.PageNumber}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                            maxVisiblePages={3}
                        />
                    </div>
                )}
                {/* === END: Pagination Block Updated === */}
            </div>

            {/* Modals */}
            {showAddModal && (
                <AddCategoryModal
                    onClose={() => setShowAddModal(false)}
                    onSuccess={() => {
                        setShowAddModal(false);
                        refreshCategories();
                    }}
                />
            )}
            {showEditModal && selectedCategory && (
                <EditCategoryModal
                    token={token}
                    category={selectedCategory}
                    onClose={() => setShowEditModal(false)}
                    onSuccess={() => {
                        setShowEditModal(false);
                        refreshCategories();
                    }}
                />
            )}
            {showDeleteModal && selectedCategory && (
                <ConfirmationModal
                    title="حذف التصنيف"
                    message={`هل أنت متأكد من حذف "${selectedCategory.name}"؟ سيتم حذف كل المنتجات المرتبطة به.`}
                    onConfirm={handleDelete}
                    onCancel={() => setShowDeleteModal(false)}
                />
            )}
        </div>
    );
};

export default AdminCategories;
