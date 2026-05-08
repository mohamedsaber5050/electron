import React, { useState, useEffect } from 'react';
import {
    FaSearch,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaEye,
    FaEdit,
    FaTrash,
    FaPlus,
    FaImages
} from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    deleteBannerAsync,
    getAllBannersAsync,
} from '../store/slices/bannerSlice';
import BannerFormModal from '../dashboardComponents/BannerFormModal';
import BannerImagesModal from '../dashboardComponents/BannerImagesModal';
import ConfirmationModal from '../dashboardComponents/ConfirmationModal';
import Pagination from '../components/Pagination';

const DashBanners = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { token } = useSelector(state => state.auth);
    const bannerState = useSelector(state => state.banner);

    // State variables
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'desc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [bannerToDelete, setBannerToDelete] = useState(null);

    // Modal states
    const [showBannerModal, setShowBannerModal] = useState(false);
    const [editingBannerId, setEditingBannerId] = useState(null);
    const [showImagesModal, setShowImagesModal] = useState(false);
    const [currentBannerId, setCurrentBannerId] = useState(null);

    // Fetch banners on component mount and when filters change
    useEffect(() => {
        const params = {
            pageNumber: currentPage,
            pageSize: pageSize,
            ...(searchTerm && { searchTerm }),
        };

        dispatch(getAllBannersAsync({ token, params }));
    }, [dispatch, token, currentPage, pageSize, searchTerm]);
    const banners = bannerState.banners || [];
    // Filter banners client-side
    const filteredBanners = banners?.filter(banner => {
        const matchesSearch = searchTerm ?
            banner.id.toString().includes(searchTerm) ||
            banner.name.toLowerCase().includes(searchTerm.toLowerCase()) :
            true;

        return matchesSearch;
    }) || [];

    // Sorting logic
    const sortedBanners = [...filteredBanners].sort((a, b) => {
        if (sortConfig.key === 'id') {
            return sortConfig.direction === 'asc' ?
                a.id - b.id :
                b.id - a.id;
        }

        if (sortConfig.key === 'name') {
            const nameA = a.name.toLowerCase();
            const nameB = b.name.toLowerCase();
            return sortConfig.direction === 'asc' ?
                nameA.localeCompare(nameB) :
                nameB.localeCompare(nameA);
        }

        return 0;
    });

    // Handle sorting
    const handleSort = (key) => {
        let direction = 'desc';
        if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = 'asc';
        }
        setSortConfig({ key, direction });
    };

    // View banner details
    const viewBannerDetails = (banner) => {
        navigate(`/dashboard/banners/${banner.id}`);
    };

    // Open modal for creating new banner
    const openCreateModal = () => {
        setEditingBannerId(null);
        setShowBannerModal(true);
    };

    // Open modal for editing banner
    const openEditModal = (banner) => {
        setEditingBannerId(banner.id);
        setShowBannerModal(true);
    };

    // Open modal for managing images
    const openImagesModal = (banner) => {
        setCurrentBannerId(banner.id);
        setShowImagesModal(true);
    };

    // Close modals
    const closeModal = () => {
        setShowBannerModal(false);
        setEditingBannerId(null);
    };

    const closeImagesModal = () => {
        setShowImagesModal(false);
        setCurrentBannerId(null);
    };

    // Handle successful form submission
    const handleModalSuccess = () => {
        // Refresh the banners list
        const params = {
            pageNumber: currentPage,
            pageSize: pageSize,
            ...(searchTerm && { searchTerm }),
        };
        dispatch(getAllBannersAsync({ token, params }));
    };

    // Delete banner
    const handleDeleteBanner = (banner) => {
        setBannerToDelete(banner);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        if (!bannerToDelete) return;

        try {
            await dispatch(deleteBannerAsync({
                token,
                sliderId: bannerToDelete.id
            })).unwrap();

            const params = {
                pageNumber: currentPage,
                pageSize,
                ...(searchTerm && { searchTerm }),
            };
            dispatch(getAllBannersAsync({ token, params }));
        } catch (error) {
            console.error('Error deleting banner:', error);
        } finally {
            setShowConfirmModal(false);
            setBannerToDelete(null);
        }
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= Math.ceil(bannerState.paginationData?.totalCount / pageSize)) {
            setCurrentPage(newPage);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Predefined banner locations
    const bannerLocations = {
        'home1': 'أعلى الصفحة الرئيسية',
        'home2': 'أسفل الصفحة الرئيسية',
        // 'shop': 'صفحة المتجر',
        'contact': 'صفحة اتصل بنا',
        'category': 'صفحات التصنيفات',
        'brand': 'صفحات الماركات',
        // 'checkout': 'صفحة الدفع',
    };

    // Calculate total pages
    const totalPages = Math.ceil(bannerState.paginationData?.totalCount / pageSize) || 1;

    return (
        <div className="p-6 bg-light-50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-light-900">إدارة البانرات</h1>
                <div className="flex items-center gap-3">
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                    >
                        <FaPlus />
                        إضافة بانر جديد
                    </button>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="ابحث برقم المعرف أو اسم البانر..."
                            className="w-full ps-10 pe-4 py-2.5 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <FaSearch className="absolute right-3 top-3 text-light-500" />
                    </div>

                    <div></div> {/* Empty div for spacing */}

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
            {bannerState.isLoading && (
                <div className="flex justify-center my-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
                </div>
            )}

            {/* Banners Table */}
            {!bannerState.isLoading && (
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
                                            رقم المعرف
                                            {sortConfig.key === 'id' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : <FaSort className="text-light-400" />}
                                        </div>
                                    </th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                        onClick={() => handleSort('name')}
                                    >
                                        <div className="flex items-center justify-start gap-1">
                                            اسم البانر
                                            {sortConfig.key === 'name' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : <FaSort className="text-light-400" />}
                                        </div>
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">عدد الصور</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedBanners.length > 0 ? (
                                    sortedBanners.map((banner, index) => (
                                        <tr key={banner.id} className="border-b border-light-200 hover:bg-light-50">
                                            <td className="py-3 px-4 text-light-600">{(currentPage - 1) * pageSize + index + 1}</td>
                                            <td className="py-3 px-4 font-medium text-light-800">#{banner.id}</td>
                                            <td className="py-3 px-4 font-medium text-light-800">{bannerLocations[banner.name]}</td>
                                            <td className="py-3 px-4 font-medium text-light-800">
                                                {banner.images ? banner.images.length : 0}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(banner)}
                                                        className="p-2 text-light-500 hover:text-blue-600"
                                                        title="تعديل"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    <button
                                                        onClick={() => openImagesModal(banner)}
                                                        className="p-2 text-light-500 hover:text-purple-600"
                                                        title="إدارة الصور"
                                                    >
                                                        <FaImages />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteBanner(banner)}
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
                                        <td colSpan="5" className="py-8 text-center text-light-500">
                                            لا توجد بانرات متطابقة مع معايير البحث
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {bannerState.paginationData?.totalCount > 0 && (
                        <div className="flex justify-between items-center p-4 border-t border-light-200">
                            <div className="text-light-600">
                                عرض {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, bannerState.paginationData.totalCount)}
                                من {bannerState.paginationData.totalCount} بانر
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
            )}

            {/* Banner Form Modal */}
            <BannerFormModal
                isOpen={showBannerModal}
                onClose={closeModal}
                bannerId={editingBannerId}
                onSuccess={handleModalSuccess}
            />

            {/* Banner Images Modal */}
            {showImagesModal && (
                <BannerImagesModal
                    isOpen={showImagesModal}
                    onClose={closeImagesModal}
                    bannerId={currentBannerId}
                    onSuccess={handleModalSuccess}
                />
            )}

            {/* Confirmation Modal */}
            {showConfirmModal && bannerToDelete && (
                <ConfirmationModal
                    title="تأكيد الحذف"
                    message={`هل أنت متأكد أنك تريد حذف البانر "${bannerToDelete.name}"؟`}
                    onConfirm={confirmDelete}
                    onCancel={() => {
                        setShowConfirmModal(false);
                        setBannerToDelete(null);
                    }}
                />
            )}
        </div>
    );
};

export default DashBanners;