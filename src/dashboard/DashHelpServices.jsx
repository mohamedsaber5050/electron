import React, { useState, useEffect } from 'react';
import {
    FaSearch,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaEdit,
    FaTrash,
    FaPlus,
    FaEye,
    FaLink,
    FaImage,
    FaSave
} from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
    getHelpServicesDataAsync,
    addHelpServicesDataAsync,
    updateHelpServicesDataAsync,
    deleteHelpServicesDataAsync,
    setCurrentHelpService,
    clearCurrentHelpService,
    clearError,
    clearMessage
} from '../store/slices/helpServicesSlice';
import ConfirmationModal from '../dashboardComponents/ConfirmationModal';
import Pagination from '../components/Pagination';
import noImage from '../assets/no-cat.png';

const DashHelpServices = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const { helpServices, loading, error, message, currentHelpService } = useSelector(state => state.helpService);

    // State management
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [serviceToDelete, setServiceToDelete] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    // Fetch help services on component mount
    useEffect(() => {
        dispatch(getHelpServicesDataAsync());
    }, [dispatch]);

    // Clear messages and errors
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                dispatch(clearMessage());
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [message, dispatch]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                dispatch(clearError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [error, dispatch]);

    // Form validation schema
    const validationSchema = Yup.object().shape({
        name: Yup.string().required('اسم الخدمة مطلوب'),
        description: Yup.string().required('وصف الخدمة مطلوب'),
        link: Yup.string().url('يجب أن يكون رابط صحيح').required('رابط الخدمة مطلوب'),
        imageFile: Yup.mixed()
            .test('fileSize', 'حجم الصورة كبير جداً', value => {
                if (!value) return true;
                return value.size <= 5 * 1024 * 1024; // 5MB
            })
            .test('fileType', 'نوع الملف غير مدعوم', value => {
                if (!value) return true;
                return ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(value.type);
            })
    });

    // Formik setup
    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: currentHelpService?.name || '',
            description: currentHelpService?.description || '',
            link: currentHelpService?.link || '',
            imageFile: null
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                const formData = new FormData();
                formData.append('name', values.name);
                formData.append('description', values.description);
                formData.append('link', values.link);
                if (values.imageFile) {
                    formData.append('imageFile', values.imageFile);
                }

                if (isEditing && currentHelpService?.id) {
                    await dispatch(updateHelpServicesDataAsync({
                        id: currentHelpService.id,
                        body: formData,
                        token
                    })).unwrap();
                } else {
                    await dispatch(addHelpServicesDataAsync({
                        body: formData,
                        token
                    })).unwrap();
                }

                handleModalClose();
                dispatch(getHelpServicesDataAsync());
            } catch (error) {
                console.error('Error saving help service:', error);
            }
        },
    });

    // Handle image preview
    const handleImageChange = (event) => {
        const file = event.currentTarget.files[0];
        formik.setFieldValue('imageFile', file);

        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => setImagePreview(e.target.result);
            reader.readAsDataURL(file);
        } else {
            setImagePreview(null);
        }
    };

    // Modal handlers
    const openCreateModal = () => {
        setIsEditing(false);
        dispatch(clearCurrentHelpService());
        setImagePreview(null);
        setShowModal(true);
    };

    const openEditModal = (service) => {
        setIsEditing(true);
        dispatch(setCurrentHelpService(service));
        setImagePreview(service.imageUrl ? `https://graduation-project-saif.runasp.net/${service.imageUrl}` : null);
        setShowModal(true);
    };

    const handleModalClose = () => {
        setShowModal(false);
        setIsEditing(false);
        dispatch(clearCurrentHelpService());
        setImagePreview(null);
        formik.resetForm();
    };

    // Delete handlers
    const handleDeleteService = (service) => {
        setServiceToDelete(service);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        if (!serviceToDelete) return;
        try {
            await dispatch(deleteHelpServicesDataAsync({
                id: serviceToDelete.id,
                token
            })).unwrap();
            dispatch(getHelpServicesDataAsync());
        } catch (error) {
            console.error('Error deleting service:', error);
        } finally {
            setShowConfirmModal(false);
            setServiceToDelete(null);
        }
    };

    return (
        <div className="p-6 bg-light-50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-light-900">إدارة الخدمات المساعدة</h1>
                <div className="flex items-center gap-3">
                    {helpServices?.length < 3 ?
                        <button
                            onClick={openCreateModal}
                            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                        >
                            <FaPlus />
                            إضافة خدمة جديدة
                        </button> : null
                    }
                </div>
            </div>

            {/* Status Messages */}
            {message && (
                <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-lg">
                    {message}
                </div>
            )}

            {error && (
                <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            {/* Loading state */}
            {loading && (
                <div className="flex justify-center my-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
                </div>
            )}

            {/* Services Table */}
            {!loading && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-light-100 border-b border-light-200">
                                <tr>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">#</th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                    >
                                        رقم المعرف
                                    </th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الصورة</th>
                                    <th
                                        className="py-3 px-4 text-start font-semibold text-light-700 cursor-pointer"
                                    >اسم الخدمة</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الوصف</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الرابط</th>
                                    <th className="py-3 px-4 text-start font-semibold text-light-700">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    helpServices.map((service, index) => (
                                        <tr key={service.id} className="border-b border-light-200 hover:bg-light-50">
                                            <td className="py-3 px-4 text-light-600">{index + 1}</td>
                                            <td className="py-3 px-4 font-medium text-light-800">#{service.id}</td>
                                            <td className="py-3 px-4">
                                                <img
                                                    src={service.imageUrl ? `https://graduation-project-saif.runasp.net/${service.imageUrl}` : noImage}
                                                    alt={service.name}
                                                    className="w-12 h-12 rounded-lg object-contain aspect-square"
                                                    onError={(e) => { e.target.src = noImage; }}
                                                />
                                            </td>
                                            <td className="py-3 px-4 font-medium text-light-800">{service.name}</td>
                                            <td className="py-3 px-4 text-light-600 max-w-xs truncate">{service.description}</td>
                                            <td className="py-3 px-4">
                                                <a
                                                    href={service.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
                                                >
                                                    <FaLink className="text-sm" />
                                                    عرض الرابط
                                                </a>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(service)}
                                                        className="p-2 text-light-500 hover:text-blue-600"
                                                        title="تعديل"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteService(service)}
                                                        className="p-2 text-light-500 hover:text-red-600"
                                                        title="حذف"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-light-200">
                            <h2 className="text-xl font-bold text-light-800">
                                {isEditing ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}
                            </h2>
                        </div>

                        <form onSubmit={formik.handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 gap-6">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-light-700 mb-2">
                                        اسم الخدمة *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formik.values.name}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${formik.touched.name && formik.errors.name
                                            ? 'border-red-500 focus:ring-red-500'
                                            : 'border-light-300 focus:ring-primary-500'
                                            }`}
                                        placeholder="أدخل اسم الخدمة"
                                    />
                                    {formik.touched.name && formik.errors.name && (
                                        <div className="mt-1 text-sm text-red-600">{formik.errors.name}</div>
                                    )}
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-light-700 mb-2">
                                        وصف الخدمة *
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formik.values.description}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        rows={3}
                                        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${formik.touched.description && formik.errors.description
                                            ? 'border-red-500 focus:ring-red-500'
                                            : 'border-light-300 focus:ring-primary-500'
                                            }`}
                                        placeholder="أدخل وصف الخدمة"
                                    />
                                    {formik.touched.description && formik.errors.description && (
                                        <div className="mt-1 text-sm text-red-600">{formik.errors.description}</div>
                                    )}
                                </div>

                                {/* Link */}
                                <div>
                                    <label className="block text-sm font-medium text-light-700 mb-2">
                                        رابط الخدمة *
                                    </label>
                                    <input
                                        type="url"
                                        name="link"
                                        value={formik.values.link}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${formik.touched.link && formik.errors.link
                                            ? 'border-red-500 focus:ring-red-500'
                                            : 'border-light-300 focus:ring-primary-500'
                                            }`}
                                        placeholder="https://example.com"
                                    />
                                    {formik.touched.link && formik.errors.link && (
                                        <div className="mt-1 text-sm text-red-600">{formik.errors.link}</div>
                                    )}
                                </div>

                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-light-700 mb-2">
                                        صورة الخدمة
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                name="imageFile"
                                                onChange={handleImageChange}
                                                accept="image/*"
                                                className="hidden"
                                                id="imageFile"
                                            />
                                            <label
                                                htmlFor="imageFile"
                                                className="block w-full p-3 border border-light-300 rounded-lg cursor-pointer hover:bg-light-50 text-center"
                                            >
                                                <FaImage className="inline-block mr-2" />
                                                اختر صورة
                                            </label>
                                            {formik.touched.imageFile && formik.errors.imageFile && (
                                                <div className="mt-1 text-sm text-red-600">{formik.errors.imageFile}</div>
                                            )}
                                        </div>

                                        {imagePreview && (
                                            <div className="w-20 h-20 border border-light-300 rounded-lg overflow-hidden">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <p className="mt-2 text-sm text-light-500">
                                        الصيغ المدعومة: JPG, PNG, WebP, GIF. الحجم الأقصى: 5MB
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-light-200">
                                <button
                                    type="button"
                                    onClick={handleModalClose}
                                    className="px-6 py-2 bg-light-300 text-light-700 rounded-lg hover:bg-light-400 transition-colors"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex items-center gap-2 px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50"
                                >
                                    {loading ? (
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    ) : (
                                        <FaSave />
                                    )}
                                    {isEditing ? 'تحديث الخدمة' : 'إضافة الخدمة'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirmation Modal for Delete */}
            {showConfirmModal && serviceToDelete && (
                <ConfirmationModal
                    title="تأكيد الحذف"
                    message={`هل أنت متأكد أنك تريد حذف الخدمة "${serviceToDelete.name}"؟`}
                    onConfirm={confirmDelete}
                    onCancel={() => {
                        setShowConfirmModal(false);
                        setServiceToDelete(null);
                    }}
                />
            )}
        </div>
    );
};

export default DashHelpServices;