// src/pages/dashboard/FixedPagesPage.jsx
import { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaSpinner } from 'react-icons/fa';
import { getAllFixedPagesAsync, deleteFixedPageAsync } from '../store/slices/fixedPageSlice';
import { useDispatch, useSelector } from 'react-redux';
import ConfirmationModal from '../dashboardComponents/ConfirmationModal';
import { Link } from 'react-router-dom';

const FixedPagesPage = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const fixedPageState = useSelector(state => state.fixedPage);
    const { fixedPages, loading, error } = fixedPageState;

    // State for modals
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [pageToDelete, setPageToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Fetch all pages on mount
    useEffect(() => {
        dispatch(getAllFixedPagesAsync({ token }));
    }, [token, dispatch]);

    // Handle delete confirmation
    const openDeleteModal = (page) => {
        setPageToDelete(page);
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        setShowDeleteModal(false);
        setPageToDelete(null);
    };

    const confirmDelete = () => {
        if (pageToDelete) {
            dispatch(deleteFixedPageAsync({ token, id: pageToDelete.id }));
            closeDeleteModal();
        }
    };

    // Filter pages based on search
    const filteredPages = fixedPages.filter(page =>
        page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        page.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 bg-light-100 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-light-900">إدارة الصفحات الثابتة</h1>
                {/* <Link
                    to={`/dashboard/fixed-pages/add`}
                    className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                    <FaPlus />
                    إضافة صفحة جديدة
                </Link> */}
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="ابحث عن صفحة..."
                        className="w-full pr-10 pl-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FaSearch className="absolute start-3 top-3 text-light-500" />
                </div>
            </div>

            {/* Pages Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex justify-center items-center py-12">
                        <FaSpinner className="animate-spin text-primary-500 text-3xl" />
                    </div>
                ) : error ? (
                    <div className="text-center py-8 text-danger-500">
                        {error}
                    </div>
                ) : (
                    <>
                        {filteredPages.length === 0 ? (
                            <div className="text-center py-8 text-light-500">
                                لا توجد صفحات متطابقة مع معايير البحث
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-light-100 border-b border-light-200">
                                        <tr>
                                            <th className="py-3 px-4 text-start font-semibold text-light-700">#</th>
                                            <th className="py-3 px-4 text-start font-semibold text-light-700">العنوان</th>
                                            {/* <th className="py-3 px-4 text-start font-semibold text-light-700">المحتوى</th> */}
                                            <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredPages.map((page, index) => (
                                            <tr key={page.id} className="border-b border-light-200 hover:bg-light-50">
                                                <td className="py-3 px-4 text-light-600">{index + 1}</td>
                                                <td className="py-3 px-4 font-medium text-light-800">
                                                    {page.title}
                                                </td>
                                                {/* <td className="py-3 px-4 text-light-700 max-w-md truncate">
                                                    {page.content}
                                                </td> */}
                                                <td className="py-3 px-4">
                                                    <div className="flex justify-start gap-2">
                                                        <Link
                                                            to={`/dashboard/fixed-pages/update/${page.id}`}
                                                            className="p-2 text-light-500 hover:text-primary-600"
                                                            title="تعديل"
                                                        >
                                                            <FaEdit />
                                                        </Link>
                                                        {/* <button
                                                            onClick={() => openDeleteModal(page)}
                                                            className="p-2 text-danger-500 hover:text-danger-600"
                                                            title="حذف"
                                                        >
                                                            <FaTrash />
                                                        </button> */}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && pageToDelete && (
                <ConfirmationModal
                    title="تأكيد الحذف"
                    message={`هل أنت متأكد أنك تريد حذف الصفحة "${pageToDelete.title}"؟`}
                    onConfirm={confirmDelete}
                    onCancel={closeDeleteModal}
                />
            )}
        </div>
    );
};

export default FixedPagesPage;