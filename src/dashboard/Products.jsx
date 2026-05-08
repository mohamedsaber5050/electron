import { useState, useEffect } from 'react';
import { FaSearch, FaPlus, FaEdit, FaTrash, FaEye, FaSortDown, FaSortUp, FaSort, FaFileExcel, FaUpload } from 'react-icons/fa';
import {
    deleteProductAsync,
    deleteMultiProductsAsync,
    exportExcelProductsAsync,
    getAllProductDetailsForAdminsAsync,
    importProductsFromExcel
} from '../store/slices/productSlice';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import DefaultProductImage from "../assets/no-image.png";
import { getAllBrandsAsync } from '../store/slices/brandSlice';
import { getAllCategoriesAsync } from '../store/slices/categorySlice';
import ConfirmationModal from '../dashboardComponents/ConfirmationModal';
import axios from 'axios';
import { apiUrl } from '../utils/constants';
import { renderPrice } from '../utils/renderPrice';
import Pagination from '../components/Pagination';

const AdminProductsPage = () => {
    // Updated params to match backend requirements
    const [params, setParams] = useState({
        Search: '',
        SortField: 'id',
        SortDescending: true,
        PageNumber: 1,
        PageSize: 10
    });

    // State for delete confirmation
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    // State for multi-delete
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [showMultiDeleteModal, setShowMultiDeleteModal] = useState(false);

    // State for import modal
    const [showImportModal, setShowImportModal] = useState(false);
    const [importFile, setImportFile] = useState(null);
    const [importStatus, setImportStatus] = useState(null); // 'idle', 'loading', 'success', 'error'
    const [importError, setImportError] = useState('');

    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const adminProductsState = useSelector(state => state.product);
    const { isLoading, productsForAdmin, paginationData, exportStatus, importStatus: reduxImportStatus } = adminProductsState;
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        // Add debounce for better performance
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
        setParams(prev => ({ ...prev, PageNumber: newPage }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSort = (key) => {
        setParams(prev => ({
            ...prev,
            SortField: key,
            SortDescending: prev.SortField === key ? !prev.SortDescending : true
        }));
    };

    // Calculate pagination information
    const totalCount = paginationData?.totalCount || 0;
    const totalPages = Math.ceil(totalCount / params.PageSize) || 1;
    const startItem = (params.PageNumber - 1) * params.PageSize + 1;
    const endItem = Math.min(params.PageNumber * params.PageSize, totalCount);

    // Fetch products on mount and when page changes
    useEffect(() => {
        dispatch(getAllProductDetailsForAdminsAsync({ token, params }));
    }, [token, params, dispatch]);

    useEffect(() => {
        dispatch(getAllBrandsAsync({ token }));
        dispatch(getAllCategoriesAsync({ token }));
    }, [token, dispatch]);

    // Delete confirmation handlers
    const openDeleteModal = (product) => {
        setProductToDelete(product);
        setShowConfirmModal(true);
    };

    const closeDeleteModal = () => {
        setShowConfirmModal(false);
        setProductToDelete(null);
    };

    const confirmDelete = () => {
        if (productToDelete) {
            dispatch(deleteProductAsync({ token, id: productToDelete.id })).then((res) => {
                dispatch(getAllProductDetailsForAdminsAsync({ token, params }))
            })
            closeDeleteModal();
        }
    };

    // Multi-delete handlers
    const toggleProductSelection = (productId) => {
        if (selectedProducts.includes(productId)) {
            setSelectedProducts(selectedProducts.filter(id => id !== productId));
        } else {
            setSelectedProducts([...selectedProducts, productId]);
        }
    };

    const toggleSelectAll = () => {
        if (selectedProducts.length === productsForAdmin.length) {
            setSelectedProducts([]);
        } else {
            setSelectedProducts(productsForAdmin.map(product => product.id));
        }
    };

    const openMultiDeleteModal = () => {
        if (selectedProducts.length > 0) {
            setShowMultiDeleteModal(true);
        }
    };

    const closeMultiDeleteModal = () => {
        setShowMultiDeleteModal(false);
    };

    const confirmMultiDelete = () => {
        if (selectedProducts.length > 0) {
            dispatch(deleteMultiProductsAsync({ token, ids: selectedProducts })).then((res) => {
                if (res.payload.data) { // Only refresh if deletion was successful
                    dispatch(getAllProductDetailsForAdminsAsync({ token, params }));
                    setSelectedProducts([]);
                }
            });
            closeMultiDeleteModal();
        }
    };

    // Render sort indicator
    const renderSortIcon = (field) => {
        if (params.SortField !== field) {
            return <FaSort className="text-light-400" />;
        }
        return params.SortDescending ?
            <FaSortDown className="text-primary-500" /> :
            <FaSortUp className="text-primary-500" />;
    };

    const handleExport = async () => {
        try {
            // First, trigger the export action in Redux
            await dispatch(exportExcelProductsAsync({ token })).unwrap();

            // Then, download the actual file
            const response = await axios.get(
                `${apiUrl}/AdminProduct/exportProductsToExcel`,
                {
                    responseType: 'blob',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'products.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Export failed:', error);
        }
    };

    const handleImportFileChange = (e) => {
        if (e.target.files.length > 0) {
            setImportFile(e.target.files[0]);
        }
    };

    const handleImportSubmit = async () => {
        if (!importFile) {
            setImportError('الرجاء اختيار ملف');
            return;
        }

        setImportStatus('loading');
        setImportError('');

        try {
            await dispatch(importProductsFromExcel({ token, file: importFile })).unwrap();

            // Import successful
            setImportStatus('success');

            // Refresh products list after a short delay
            setTimeout(() => {
                setShowImportModal(false);
                dispatch(getAllProductDetailsForAdminsAsync({ token, params }));
            }, 1500);
        } catch (error) {
            setImportStatus('error');
            setImportError(error.message || 'حدث خطأ أثناء الاستيراد');
        }
    };

    const closeImportModal = () => {
        setShowImportModal(false);
        setImportFile(null);
        setImportStatus(null);
        setImportError('');
    };

    return (
        <div className="p-6 bg-light-100 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8 gap-4 flex-wrap">
                <h1 className="text-2xl font-bold text-light-900">إدارة المنتجات</h1>
                <div className="flex items-center gap-3 flex-wrap">
                    {selectedProducts.length > 0 && (
                        <button
                            onClick={openMultiDeleteModal}
                            className="flex items-center gap-2 bg-danger-600 hover:bg-danger-700 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                            <FaTrash />
                            حذف المحدد ({selectedProducts.length})
                        </button>
                    )}
                    <button
                        onClick={handleExport}
                        disabled={exportStatus === 'loading'}
                        className="flex items-center gap-2 bg-success-600 hover:bg-success-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-70"
                    >
                        <FaFileExcel />
                        {exportStatus === 'loading' ? 'جاري التصدير...' : 'تصدير المنتجات'}
                    </button>
                    <button
                        onClick={() => setShowImportModal(true)}
                        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        <FaUpload />
                        استيراد المنتجات
                    </button>
                    <Link to={"/dashboard/products/add"} className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-colors">
                        <FaPlus />
                        إضافة منتج جديد
                    </Link>
                </div>
            </div>

            {/* Import Modal */}
            {showImportModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">استيراد المنتجات من ملف إكسل</h2>

                        <div className="mb-4">
                            <label className="block text-light-700 mb-2">
                                اختر ملف Excel (XLSX)
                            </label>
                            <input
                                type="file"
                                accept=".xlsx, .xls"
                                onChange={handleImportFileChange}
                                className="w-full p-2 border rounded"
                                disabled={importStatus === 'loading' || importStatus === 'success'}
                            />
                        </div>

                        {importError && (
                            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                                {importError}
                            </div>
                        )}

                        {importStatus === 'success' && (
                            <div className="mb-4 p-3 bg-success-100 text-success-700 rounded-lg">
                                تم استيراد المنتجات بنجاح!
                            </div>
                        )}

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={closeImportModal}
                                disabled={importStatus === 'loading'}
                                className="px-4 py-2 text-light-600 hover:bg-light-100 rounded-lg disabled:opacity-70"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={handleImportSubmit}
                                disabled={importStatus === 'loading' || importStatus === 'success'}
                                className="px-4 py-2 bg-primary-500 text-white rounded-lg disabled:bg-primary-300"
                            >
                                {importStatus === 'loading' ? 'جاري الاستيراد...' : 'استيراد'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            placeholder="ابحث عن منتج..."
                            className="w-full pr-10 pl-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={searchTerm}
                            onChange={handleSearch}
                        />
                        <FaSearch className="absolute start-3 top-3 text-light-500" />
                    </div>
                    <div>
                        <select
                            className="w-full px-4 py-1 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={params.PageSize}
                            onChange={(e) => {
                                setParams(prev => ({
                                    ...prev,
                                    PageSize: Number(e.target.value),
                                    PageNumber: 1
                                }));
                            }}
                        >
                            <option value="5">5 لكل صفحة</option>
                            <option value="10">10 لكل صفحة</option>
                            <option value="20">20 لكل صفحة</option>
                            <option value="50">50 لكل صفحة</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-light-100 border-b border-light-200">
                                    <tr>
                                        <th className="py-3 px-4 text-start font-semibold text-light-700">
                                            <input
                                                type="checkbox"
                                                checked={selectedProducts.length === productsForAdmin.length && productsForAdmin.length > 0}
                                                onChange={toggleSelectAll}
                                                className="form-checkbox h-4 w-4 text-primary-600"
                                            />
                                        </th>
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
                                        <th
                                            className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                            onClick={() => handleSort('Category')}
                                        >
                                            <div className="flex items-center justify-start gap-1">
                                                الفئة
                                                {renderSortIcon('Category')}
                                            </div>
                                        </th>
                                        <th
                                            className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                            onClick={() => handleSort('price')}
                                        >
                                            <div className="flex items-center justify-start gap-1">
                                                السعر
                                                {renderSortIcon('price')}
                                            </div>
                                        </th>
                                        <th className="py-3 px-4 text-start font-semibold text-light-700">المخزون</th>
                                        <th
                                            className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                            onClick={() => handleSort('soldCount')}
                                        >
                                            <div className="flex items-center justify-start gap-1">
                                                عدد المبيعات المعلن
                                                {renderSortIcon('soldCount')}
                                            </div>
                                        </th>
                                        <th
                                            className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                            onClick={() => handleSort('soldCount')}
                                        >
                                            <div className="flex items-center justify-start gap-1">
                                                عدد المبيعات
                                                {renderSortIcon('soldCount')}
                                            </div>
                                        </th>
                                        <th
                                            className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                            onClick={() => handleSort('status')}
                                        >
                                            <div className="flex items-center justify-start gap-1">
                                                الحالة
                                                {renderSortIcon('status')}
                                            </div>
                                        </th>
                                        <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productsForAdmin.length > 0 ? (
                                        productsForAdmin.map((product, index) => (
                                            <tr key={product.id} className="border-b border-light-200 hover:bg-light-50">
                                                <td className="py-3 px-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedProducts.includes(product.id)}
                                                        onChange={() => toggleProductSelection(product.id)}
                                                        className="form-checkbox h-4 w-4 text-primary-600"
                                                    />
                                                </td>
                                                <td className="py-3 px-4 text-light-600">{startItem + index}</td>
                                                <td className="py-3 px-4">
                                                    {product.images && product.images.length > 0 ? (
                                                        <img
                                                            onError={(e) => {
                                                                e.target.src = DefaultProductImage;
                                                            }}
                                                            src={`https://graduation-project-saif.runasp.net/${product.images[0].imageUrl}`}
                                                            alt={product.name}
                                                            className="w-16 h-16 object-contain rounded-lg"
                                                        />
                                                    ) : (
                                                        <div className="bg-light-200 border-2 border-dashed rounded-xl w-16 h-16" />
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 font-medium text-light-800">
                                                    {product.name}
                                                    <div className="text-sm text-light-500">{product.brandName}</div>
                                                </td>
                                                <td className="py-3 px-4 text-light-700">{product.categoryName}</td>
                                                <td className="py-3 px-4 font-medium">
                                                    {product.hasDiscount ? (
                                                        <>
                                                            <span className="text-danger-500 line-through me-2 flex items-center gap-1">
                                                                {renderPrice(product.price, "sm")}
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                {renderPrice(product.discountedPrice, "base")}
                                                            </span>                                                        </>
                                                    ) : (
                                                        <span className="flex items-center gap-1">
                                                            {renderPrice(product.price, "base")}
                                                        </span>)}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className={`px-2 py-1 rounded-full text-nowrap text-xs font-medium ${product.stockQuantity > 10
                                                        ? 'bg-success-100 text-success-800'
                                                        : product.stockQuantity > 0
                                                            ? 'bg-warning-100 text-warning-800'
                                                            : 'bg-danger-100 text-danger-800'
                                                        }`}>
                                                        {product.stockQuantity > 0 ? `${product.stockQuantity} متوفر` : 'نفذ من المخزون'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className="bg-primary-100 text-primary-800 text-nowrap px-2 py-1 rounded-full text-xs font-medium">
                                                        {product.soldCount || 0} عملية
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className="bg-primary-100 text-primary-800 text-nowrap px-2 py-1 rounded-full text-xs font-medium">
                                                        {product.realSoldCount || 0} عملية
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.isActive
                                                        ? 'bg-success-100 text-success-800'
                                                        : 'bg-danger-100 text-danger-800'
                                                        }`}>
                                                        {product.isActive ? 'نشط' : 'غير نشط'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex justify-start gap-2">
                                                        <Link
                                                            to={`/dashboard/products/${product.id}`}
                                                            className="p-2 text-light-500 hover:text-primary-600"
                                                            title="عرض"
                                                        >
                                                            <FaEye />
                                                        </Link>
                                                        <Link
                                                            to={`/dashboard/products/edit/${product.id}`}
                                                            className="p-2 text-light-500 hover:text-primary-600"
                                                            title="تعديل"
                                                        >
                                                            <FaEdit />
                                                        </Link>
                                                        <button
                                                            onClick={() => openDeleteModal(product)}
                                                            className="p-2 text-danger-500 hover:text-danger-600"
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
                                            <td colSpan="11" className="py-8 text-center text-light-500">
                                                لا توجد منتجات متطابقة مع معايير البحث
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Updated Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-between items-center p-4 border-t border-light-200">
                                <div className="text-light-600">
                                    عرض {startItem} - {endItem} من {totalCount} منتج
                                </div>

                                <div className="flex justify-center py-6">
                                    <Pagination
                                        currentPage={paginationData.pageNumber}
                                        totalPages={totalPages}
                                        onPageChange={handlePageChange}
                                        maxVisiblePages={3}
                                    />
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Single Delete Confirmation Modal */}
            {showConfirmModal && productToDelete && (
                <ConfirmationModal
                    title="تأكيد الحذف"
                    message={`هل أنت متأكد أنك تريد حذف المنتج "${productToDelete.name}"؟`}
                    onConfirm={confirmDelete}
                    onCancel={closeDeleteModal}
                />
            )}

            {/* Multi-Delete Confirmation Modal */}
            {showMultiDeleteModal && (
                <ConfirmationModal
                    title="تأكيد الحذف الجماعي"
                    message={`هل أنت متأكد أنك تريد حذف ${selectedProducts.length} منتج(منتجات) محددة؟`}
                    onConfirm={confirmMultiDelete}
                    onCancel={closeMultiDeleteModal}
                />
            )}
        </div>
    );
};

export default AdminProductsPage;