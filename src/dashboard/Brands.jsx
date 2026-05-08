// src/pages/DashBrands.jsx

import React, { useState, useEffect } from 'react';
import {
  FaSearch,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaEdit,
  FaTrash,
  FaPlus,
} from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getAllBrandsAsync, deleteBrandAsync } from '../store/slices/brandSlice';
import BrandFormModal from '../dashboardComponents/BrandFormModal';
import ConfirmationModal from '../dashboardComponents/ConfirmationModal';
import Pagination from '../components/Pagination';
import noImage from '../assets/no-cat.png';

const DashBrands = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector(state => state.auth);
  const brandState = useSelector(state => state.brand);

  // ... (باقي الـ state والـ functions تبقى كما هي)
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBrandId, setEditingBrandId] = useState(null);

  // Fetch brands on component mount and when filters change
  useEffect(() => {
    const params = {
      pageNumber: currentPage,
      pageSize: pageSize,
      ...(searchTerm && { searchTerm }),
    };

    dispatch(getAllBrandsAsync({ token, params }));
  }, [dispatch, token, currentPage, pageSize, searchTerm]);

  // Filter brands client-side
  const filteredBrands = brandState.brands?.filter(brand =>
    searchTerm
      ? brand.id.toString().includes(searchTerm) ||
      brand.name.toLowerCase().includes(searchTerm.toLowerCase())
      : true
  ) || [];

  // Sorting logic
  const sortedBrands = [...filteredBrands].sort((a, b) => {
    if (sortConfig.key === 'id') {
      return sortConfig.direction === 'asc' ? a.id - b.id : b.id - a.id;
    }
    if (sortConfig.key === 'name') {
      return sortConfig.direction === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    }
    return 0;
  });

  // Handle sorting
  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  // Modal handlers
  const openCreateModal = () => {
    setEditingBrandId(null);
    setShowModal(true);
  };

  const openEditModal = (brand) => {
    setEditingBrandId(brand.id);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBrandId(null);
  };

  const handleModalSuccess = () => {
    const params = {
      pageNumber: currentPage,
      pageSize,
      ...(searchTerm && { searchTerm }),
    };
    dispatch(getAllBrandsAsync({ token, params }));
  };

  // Delete handlers
  const handleDeleteBrand = (brand) => {
    setBrandToDelete(brand);
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!brandToDelete) return;
    try {
      await dispatch(deleteBrandAsync({ token, id: brandToDelete.id })).unwrap();
      handleModalSuccess(); // Refresh list
    } catch (error) {
      console.error('Error deleting brand:', error);
    } finally {
      setShowConfirmModal(false);
      setBrandToDelete(null);
    }
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Calculate total pages
  const totalPages = Math.ceil(brandState.paginationData?.totalCount / pageSize) || 1;

  return (
    <div className="p-6 bg-light-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-light-900">إدارة العلامات التجارية</h1>
        <div className="flex items-center gap-3">
          <span className="text-light-600">إجمالي العلامات: {brandState.paginationData?.totalCount || 0}</span>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            <FaPlus />
            إضافة علامة تجارية
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <input
              type="text"
              placeholder="ابحث بالمعرف أو اسم العلامة التجارية..."
              className="w-full ps-10 pe-4 py-2.5 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
        </div>
      </div>

      {/* Loading state */}
      {brandState.isLoading && (
        <div className="flex justify-center my-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      )}

      {/* Brands Table */}
      {!brandState.isLoading && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* ... thead remains the same ... */}
              <thead className="bg-light-100 border-b border-light-200">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold text-light-700">#</th>
                  <th
                    className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                    onClick={() => handleSort('id')}
                  >
                    <div className="flex items-center justify-start gap-1">
                      رقم المعرف
                      {sortConfig.key === 'id' ? (
                        sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                      ) : <FaSort className="text-light-400" />}
                    </div>
                  </th>
                  <th className="py-3 px-4 text-start font-semibold text-light-700">الصورة</th>
                  <th
                    className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center justify-start gap-1">
                      اسم العلامة التجارية
                      {sortConfig.key === 'name' ? (
                        sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                      ) : <FaSort className="text-light-400" />}
                    </div>
                  </th>
                  <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {sortedBrands.length > 0 ? (
                  sortedBrands.map((brand, index) => (
                    <tr key={brand.id} className="border-b border-light-200 hover:bg-light-50">
                      <td className="py-3 px-4 text-light-600">{(currentPage - 1) * pageSize + index + 1}</td>
                      <td className="py-3 px-4 font-medium text-light-800">#{brand.id}</td>
                      <td className="py-3 px-4">
                        <img
                          src={`https://graduation-project-saif.runasp.net/${brand.imageUrl}`}
                          alt={brand.name}
                          className="w-12 h-12 rounded-lg object-contain aspect-square"
                          onError={(e) => { e.target.src = noImage; }}
                        />
                      </td>
                      <td className="py-3 px-4 font-medium text-light-800">{brand.name}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(brand)}
                            className="p-2 text-light-500 hover:text-blue-600"
                            title="تعديل"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDeleteBrand(brand)}
                            className="p-2 text-light-500 hover:text-red-600"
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
                    <td colSpan="4" className="py-8 text-center text-light-500">
                      لا توجد علامات تجارية تطابق البحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* === START: Pagination Block Updated === */}
          {brandState.paginationData?.totalCount > 0 && (
            <div className="flex justify-between items-center p-4 border-t border-light-200">
              <div className="text-light-600">
                عرض {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, brandState.paginationData.totalCount)}
                {' '}من {brandState.paginationData.totalCount}
              </div>

              {/* 2. استخدام مكون Pagination */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                maxVisiblePages={3} // يمكنك تعديل هذا الرقم حسب الحاجة
              />
            </div>
          )}
          {/* === END: Pagination Block Updated === */}
        </div>
      )}

      {/* Modals */}
      <BrandFormModal
        isOpen={showModal}
        onClose={closeModal}
        brandId={editingBrandId}
        onSuccess={handleModalSuccess}
      />
      {showConfirmModal && brandToDelete && (
        <ConfirmationModal
          title="تأكيد الحذف"
          message={`هل أنت متأكد أنك تريد حذف العلامة التجارية "${brandToDelete.name}"؟`}
          onConfirm={confirmDelete}
          onCancel={() => {
            setShowConfirmModal(false);
            setBrandToDelete(null);
          }}
        />
      )}
    </div>
  );
};

export default DashBrands;
