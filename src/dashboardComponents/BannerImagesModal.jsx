import React, { useState, useEffect } from 'react';
import {
    FaTimes,
    FaPlus,
    FaEdit,
    FaTrash,
    FaStar,
    FaCheck,
    FaImage,
    FaEye
} from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import {
    addBannerImageAsync,
    updateBannerImageAsync,
    deleteBannerImageAsync,
    deleteAllBannerImagesAsync
} from '../store/slices/bannerSlice';
import BannerImageFormModal from './BannerImageFormModal';
import ConfirmationModal from './ConfirmationModal';

const BannerImagesModal = ({ isOpen, onClose, bannerId, onSuccess }) => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const bannerState = useSelector(state => state.banner);

    const [banner, setBanner] = useState(null);
    const [showImageForm, setShowImageForm] = useState(false);
    const [editingImage, setEditingImage] = useState(null);
    const [showConfirmDeleteImage, setShowConfirmDeleteImage] = useState(false);
    const [imageToDelete, setImageToDelete] = useState(null);
    const [showConfirmDeleteAll, setShowConfirmDeleteAll] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Find banner when modal opens
    useEffect(() => {
        if (bannerId && bannerState.banners) {
            const foundBanner = bannerState.banners.find(b => b.id === bannerId);
            if (foundBanner) {
                setBanner(foundBanner);
            }
        } else {
            setBanner(null);
        }
    }, [bannerId, bannerState.banners]);

    const openAddImageForm = () => {
        setEditingImage(null);
        setShowImageForm(true);
    };

    const openEditImageForm = (image) => {
        setEditingImage(image);
        setShowImageForm(true);
    };

    const handleDeleteImage = (image) => {
        setImageToDelete(image);
        setShowConfirmDeleteImage(true);
    };

    const confirmDeleteImage = async () => {
        if (!imageToDelete || !bannerId) return;

        setIsSubmitting(true);
        setError('');

        try {
            await dispatch(deleteBannerImageAsync({
                body: { id: imageToDelete.id, sliderId: bannerId },
                token
            })).unwrap();

            setSuccessMessage('تم حذف الصورة بنجاح');
            setTimeout(() => {
                setSuccessMessage('');
                if (onSuccess) onSuccess();
            }, 1500);
        } catch (error) {
            setError(error.message || 'حدث خطأ أثناء حذف الصورة');
        } finally {
            setIsSubmitting(false);
            setShowConfirmDeleteImage(false);
            setImageToDelete(null);
        }
    };

    const handleDeleteAllImages = () => {
        setShowConfirmDeleteAll(true);
    };

    const confirmDeleteAllImages = async () => {
        if (!bannerId) return;

        setIsSubmitting(true);
        setError('');

        try {
            await dispatch(deleteAllBannerImagesAsync({
                sliderId: bannerId,
                token
            })).unwrap();

            setSuccessMessage('تم حذف جميع الصور بنجاح');
            setTimeout(() => {
                setSuccessMessage('');
                if (onSuccess) onSuccess();
            }, 1500);
        } catch (error) {
            setError(error.message || 'حدث خطأ أثناء حذف جميع الصور');
        } finally {
            setIsSubmitting(false);
            setShowConfirmDeleteAll(false);
        }
    };

    const setAsActiveImage = async (image) => {
        if (!bannerId) return;

        setIsSubmitting(true);
        setError('');

        try {
            // Prepare body with existing data
            const body = {
                id: image.id,
                sliderId: bannerId,
                IsActiveSliderId: bannerId, // Set this banner as active
                caption: image.caption || '',
                // For updating, we don't need to send image file again
            };

            await dispatch(updateBannerImageAsync({
                body,
                token
            })).unwrap();

            setSuccessMessage('تم تعيين الصورة كصورة نشطة بنجاح');
            setTimeout(() => {
                setSuccessMessage('');
                if (onSuccess) onSuccess();
            }, 1500);
        } catch (error) {
            setError(error.message || 'حدث خطأ أثناء تعيين الصورة النشطة');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleImageFormSuccess = () => {
        setShowImageForm(false);
        setEditingImage(null);
        if (onSuccess) onSuccess();
    };

    if (!isOpen || !banner) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center border-b border-light-200 p-4">
                    <h3 className="text-xl font-bold text-light-900">
                        إدارة صور البانر: {banner.name}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-light-500 hover:text-light-700"
                    >
                        <FaTimes />
                    </button>
                </div>

                <div className="p-6 flex-grow overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-lg font-semibold text-light-800">
                            الصور ({banner.images?.length || 0})
                        </h4>
                        <div className="flex gap-3">
                            <button
                                onClick={handleDeleteAllImages}
                                disabled={!banner.images || banner.images.length === 0}
                                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 disabled:opacity-50"
                            >
                                <FaTrash />
                                حذف جميع الصور
                            </button>
                            <button
                                onClick={openAddImageForm}
                                className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                            >
                                <FaPlus />
                                إضافة صورة جديدة
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
                            {error}
                        </div>
                    )}

                    {successMessage && (
                        <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                            {successMessage}
                        </div>
                    )}

                    {banner.images && banner.images.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {banner.images.map((image) => (
                                <div
                                    key={image.id}
                                    className="border border-light-200 rounded-lg overflow-hidden"
                                >
                                    <div className="relative aspect-video bg-light-100">
                                        {image.imageUrl ? (
                                            <img
                                                src={"https://graduation-project-saif.runasp.net" + image.imageUrl}
                                                alt={image.caption || `صورة البانر ${banner.name}`}
                                                className="w-full h-full object-contain"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-light-400">
                                                <FaImage className="text-3xl" />
                                            </div>
                                        )}

                                        {image.isActive && (
                                            <div className="absolute top-2 left-2 bg-green-500 text-white rounded-full p-1">
                                                <FaStar />
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-3">
                                        <div className="flex justify-between items-center mb-2">
                                            <h5 className="font-medium text-light-800">
                                                {image.caption || 'بدون عنوان'}
                                            </h5>
                                            {!image.isActive && (
                                                <button
                                                    onClick={() => setAsActiveImage(image)}
                                                    disabled={isSubmitting}
                                                    className="p-1 text-light-500 hover:text-green-600"
                                                    title="تعيين كنشط"
                                                >
                                                    <FaCheck />
                                                </button>
                                            )}
                                        </div>

                                        <div className="flex justify-end gap-2 mt-3">
                                            <button
                                                onClick={() => openEditImageForm(image)}
                                                className="p-1.5 text-light-500 hover:text-blue-600"
                                                title="تعديل"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteImage(image)}
                                                className="p-1.5 text-light-500 hover:text-red-600"
                                                title="حذف"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10 text-light-500">
                            <FaImage className="mx-auto text-4xl mb-3" />
                            <p>لا توجد صور لهذا البانر</p>
                            <button
                                onClick={openAddImageForm}
                                className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                            >
                                إضافة صورة جديدة
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Image Form Modal */}
            {showImageForm && (
                <BannerImageFormModal
                    isOpen={showImageForm}
                    onClose={() => setShowImageForm(false)}
                    bannerId={bannerId}
                    image={editingImage}
                    onSuccess={handleImageFormSuccess}
                />
            )}

            {/* Delete Image Confirmation */}
            {showConfirmDeleteImage && (
                <ConfirmationModal
                    isOpen={showConfirmDeleteImage}
                    onClose={() => setShowConfirmDeleteImage(false)}
                    title="تأكيد الحذف"
                    message="هل أنت متأكد أنك تريد حذف هذه الصورة؟"
                    onConfirm={confirmDeleteImage}
                    confirmText="حذف"
                    cancelText="إلغاء"
                    confirmColor="red"
                />
            )}

            {/* Delete All Images Confirmation */}
            {showConfirmDeleteAll && (
                <ConfirmationModal
                    isOpen={showConfirmDeleteAll}
                    onClose={() => setShowConfirmDeleteAll(false)}
                    title="تأكيد الحذف"
                    message="هل أنت متأكد أنك تريد حذف جميع الصور لهذا البانر؟"
                    onConfirm={confirmDeleteAllImages}
                    confirmText="حذف الكل"
                    cancelText="إلغاء"
                    confirmColor="red"
                />
            )}
        </div>
    );
};

export default BannerImagesModal;