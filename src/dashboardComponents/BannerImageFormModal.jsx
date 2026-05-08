import React, { useState, useEffect } from 'react';
import { FaTimes, FaUpload, FaInfoCircle } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
    addBannerImageAsync,
    updateBannerImageAsync
} from '../store/slices/bannerSlice';

const BannerImageFormModal = ({ isOpen, onClose, bannerId, image, onSuccess }) => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const [imagePreview, setImagePreview] = useState(`https://graduation-project-saif.runasp.net${image?.imageUrl}` || '');
    const [isDragging, setIsDragging] = useState(false);

    // Form validation schema
    const validationSchema = Yup.object({
        caption: Yup.string().nullable(),
        isActive: Yup.boolean(),
        imageFile: Yup.mixed()
            .test('file-or-existing', 'الصورة مطلوبة', function (value) {
                if (image) return true;
                return !!value;
            }).nullable()
    });

    const formik = useFormik({
        initialValues: {
            caption: image?.caption || '',
            isActive: image?.isActive || false,
            imageFile: null
        },
        validationSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                const payload = {
                    sliderId: bannerId,
                    caption: values.caption,
                    isActive: values.isActive,
                    imageFile: values.imageFile,
                    ...(image && { id: image.id })
                };

                if (image) {
                    await dispatch(updateBannerImageAsync({
                        body: payload,
                        token
                    })).unwrap();
                } else {
                    await dispatch(addBannerImageAsync({
                        body: payload,
                        token
                    })).unwrap();
                }

                if (onSuccess) onSuccess();
                onClose();
            } catch (error) {
                formik.setStatus(error.message || 'حدث خطأ أثناء معالجة الصورة');
            }
        }
    });

    // Handle drag and drop
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleFileSelect(file);
        }
    };

    const handleFileSelect = (file) => {
        formik.setFieldValue('imageFile', file);

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            formik.resetForm();
            setImagePreview(`https://graduation-project-saif.runasp.net${image?.imageUrl}` || '');
            setIsDragging(false);
        }
    }, [isOpen, image]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden transform transition-all duration-300 scale-95 animate-fade-in"
                style={{ maxHeight: '90vh' }}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-light-300 to-light-300 p-5 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-light-800">
                            {image ? 'تعديل صورة البانر' : 'إضافة صورة بانر جديدة'}
                        </h2>
                        <p className="text-light-700 text-sm mt-1">
                            {image ? 'تعديل الصورة الحالية' : 'أضف صورة جديدة لبانر الموقع'}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-light-700 hover:text-danger-600 transition-colors"
                    >
                        <FaTimes className="text-xl" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 120px)' }}>
                    <form onSubmit={formik.handleSubmit}>
                        {/* Image Upload */}
                        <div className="mb-8">
                            <div className="flex items-center mb-3">
                                <label className="block text-lg font-medium text-light-800">
                                    صورة البانر
                                </label>
                                <div
                                    className="ms-2 text-light-500 cursor-help relative group"
                                    title="يجب أن تكون الصورة عالية الجودة وبأبعاد مناسبة للبانر"
                                >
                                    <FaInfoCircle />
                                    <span className="absolute top-full start-full transform mb-2 w-64 p-3 bg-white text-sm text-light-700 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                        الأبعاد الموصى بها: 1920 * 1080 بكسل<br />
                                        الصيغ المدعومة: JPG, PNG, GIF
                                    </span>
                                </div>
                            </div>

                            <div
                                className={`relative border-2 border-dashed rounded-2xl overflow-hidden transition-all duration-300 ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-light-300 hover:border-primary-400'}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                {imagePreview ? (
                                    <div className="relative min-h-40 aspect-[16/9]">
                                        <img
                                            src={imagePreview}
                                            alt="صورة البانر"
                                            className="w-full max-h-64 object-contain mx-auto"
                                        />
                                        <div className="absolute bottom-4 end-1/2 transform -translate-x-1/2">
                                            <label className="cursor-pointer px-5 py-2.5 bg-white/90 text-primary-600 font-medium rounded-full shadow-md hover:bg-white transition-all flex items-center gap-2">
                                                <FaUpload />
                                                تغيير الصورة
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={(e) => {
                                                        if (e.target.files[0]) {
                                                            handleFileSelect(e.target.files[0]);
                                                        }
                                                    }}
                                                />
                                            </label>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-10 text-center">
                                        <div className="mb-4 text-light-400">
                                            <FaUpload className="text-5xl mx-auto" />
                                        </div>
                                        <p className="text-light-600 mb-2">
                                            <span className="font-medium text-primary-600">اسحب وأفلت الصورة هنا</span> أو
                                        </p>
                                        <label className="cursor-pointer px-5 py-2.5 bg-primary-50 text-primary-600 font-medium rounded-full hover:bg-primary-100 transition-colors">
                                            اختر صورة من جهازك
                                            <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => {
                                                    if (e.target.files[0]) {
                                                        handleFileSelect(e.target.files[0]);
                                                    }
                                                }}
                                            />
                                        </label>
                                        <p className="text-xs text-light-500 mt-3">
                                            PNG, JPG, GIF بحد أقصى 5 ميجابايت
                                        </p>
                                    </div>
                                )}
                            </div>

                            {formik.touched.imageFile && formik.errors.imageFile && (
                                <p className="text-danger-500 text-sm mt-2 px-2">
                                    {formik.errors.imageFile}
                                </p>
                            )}
                        </div>

                        {/* Caption */}
                        <div className="mb-6">
                            <label htmlFor="caption" className="block text-lg font-medium text-light-800 mb-3">
                                اللينك
                            </label>
                            <input
                                id="caption"
                                name="caption"
                                value={formik.values.caption}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all ${formik.touched.caption && formik.errors.caption
                                    ? 'border-danger-500'
                                    : 'border-light-300 hover:border-primary-400'
                                    }`}
                                placeholder="أدخل اللينك"
                                rows="3"
                            />
                            {formik.touched.caption && formik.errors.caption && (
                                <p className="text-danger-500 text-sm mt-2 px-2">
                                    {formik.errors.caption}
                                </p>
                            )}
                        </div>

                        {/* Active Status */}
                        <div className="flex items-center mb-6 p-3 bg-light-50 rounded-xl">
                            <input
                                type="checkbox"
                                id="isActive"
                                name="isActive"
                                checked={formik.values.isActive}
                                onChange={formik.handleChange}
                                className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                            />
                            <label htmlFor="isActive" className="ms-3 text-light-700 text-lg">
                                تعيين كصورة نشطة للبانر
                            </label>
                        </div>

                        {/* Error Message */}
                        {formik.status && (
                            <div className="mb-6 p-4 bg-danger-50 border-l-4 border-danger-500 text-danger-700 rounded-lg">
                                <p className="font-medium">{formik.status}</p>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-4 pt-4 border-t border-light-200">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-3 text-light-700 bg-light-100 rounded-xl hover:bg-light-200 transition-colors font-medium"
                                disabled={formik.isSubmitting}
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className={`px-8 py-3 rounded-xl font-medium transition-all flex items-center justify-center ${formik.isSubmitting
                                    ? 'bg-primary-400'
                                    : 'bg-primary-600 hover:bg-primary-700 text-white'
                                    }`}
                                disabled={formik.isSubmitting || (!imagePreview && !image)}
                            >
                                {formik.isSubmitting ? (
                                    <>
                                        <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white me-2"></span>
                                        جاري الحفظ...
                                    </>
                                ) : image ? 'تحديث الصورة' : 'إضافة الصورة'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BannerImageFormModal;