// src/components/BrandFormModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
    FaTimes,
    FaSave,
    FaSpinner,
    FaTrash,
    FaUpload
} from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { getOneBrandAsync, addBrandAsync, updateBrandAsync } from '../store/slices/brandSlice';

const BrandFormModal = ({ isOpen, onClose, brandId = null, onSuccess }) => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);

    const isEditMode = Boolean(brandId);
    const fileInputRef = useRef(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [existingImageUrl, setExistingImageUrl] = useState('');

    // Validation Schema
    const validationSchema = Yup.object({
        name: Yup.string()
            .required('اسم العلامة التجارية مطلوب')
            .min(2, 'اسم العلامة التجارية يجب أن يكون على الأقل حرفين'),
        imageFile: Yup.mixed()
            .test('fileOrExisting', 'صورة العلامة التجارية مطلوبة', value => {
                // For new brands, image is required
                if (!isEditMode) {
                    return value instanceof File;
                }
                // For edit mode, image is optional (can be existing or new)
                return true;
            })
            .test('fileType', 'نوع الملف غير مدعوم', value => {
                if (!value || value === 'existing') return true;
                if (value instanceof File) {
                    return ['image/jpeg', 'image/png', 'image/webp'].includes(value.type);
                }
                return true;
            })
            .test('fileSize', 'حجم الملف كبير جداً (الحد الأقصى 2MB)', value => {
                if (!value || value === 'existing') return true;
                if (value instanceof File) {
                    return value.size <= 100 * 1024 * 1024; // 2MB
                }
                return true;
            })
    });

    // Formik setup
    const formik = useFormik({
        initialValues: {
            name: '',
            imageFile: null
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                if (isEditMode) {
                    await dispatch(updateBrandAsync({
                        token,
                        id: brandId,
                        body: values,
                    })).unwrap();
                } else {
                    await dispatch(addBrandAsync({
                        token,
                        body: values,
                    })).unwrap();
                }

                if (onSuccess) onSuccess();
                onClose();
            } catch (error) {
                console.error('Error saving brand:', error);
                formik.setStatus('حدث خطأ أثناء حفظ البيانات. الرجاء المحاولة مرة أخرى');
            }
        }
    });

    // Reset form when modal opens/closes
    useEffect(() => {
        if (isOpen) {
            formik.resetForm();
            setExistingImageUrl('');

            if (isEditMode && brandId) {
                setIsLoadingDetails(true);
                dispatch(getOneBrandAsync({ token, id: brandId }))
                    .unwrap()
                    .then((response) => {
                        const brandData = response.data;
                        formik.setValues({
                            name: brandData.name,
                            imageFile: brandData.imageUrl ? 'existing' : null
                        });

                        if (brandData.imageUrl) {
                            setExistingImageUrl(`https://graduation-project-saif.runasp.net/${brandData.imageUrl}`);
                        }
                    })
                    .catch((error) => {
                        formik.setStatus('حدث خطأ في تحميل بيانات العلامة التجارية');
                    })
                    .finally(() => {
                        setIsLoadingDetails(false);
                    });
            }
        }
    }, [isOpen, isEditMode, brandId, dispatch, token]);

    // Handle image upload
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        formik.setFieldValue('imageFile', file);
        formik.setFieldTouched('imageFile', true, false);
    };

    // Remove uploaded image
    const handleRemoveImage = () => {
        formik.setFieldValue('imageFile', null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleClose = () => {
        if (!formik.isSubmitting) {
            onClose();
        }
    };

    if (!isOpen) {
        return null;
    }

    // Determine preview URL
    const previewUrl = formik.values.imageFile instanceof File
        ? URL.createObjectURL(formik.values.imageFile)
        : existingImageUrl;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
                {/* Modal Header */}
                <div className="p-6 border-b border-light-200 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-light-800">
                        {isEditMode ? 'تعديل العلامة التجارية' : 'إضافة علامة تجارية جديدة'}
                    </h3>
                    <button
                        onClick={handleClose}
                        disabled={formik.isSubmitting}
                        className="text-light-500 hover:text-light-700 disabled:text-light-400"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-6">
                    {isLoadingDetails ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
                        </div>
                    ) : (
                        <form onSubmit={formik.handleSubmit}>
                            <div className="space-y-6">
                                {/* Form status message */}
                                {formik.status && (
                                    <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                                        {formik.status}
                                    </div>
                                )}

                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-light-700 mb-2">
                                        شعار العلامة التجارية {!isEditMode && '*'}
                                    </label>

                                    <div className="flex flex-col items-center gap-4">
                                        {previewUrl ? (
                                            <div className="relative">
                                                <img
                                                    src={previewUrl}
                                                    alt="Brand preview"
                                                    className="w-32 h-32 object-contain border border-light-200 rounded-lg"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveImage}
                                                    className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 translate-x-1/2 -translate-y-1/2"
                                                >
                                                    <FaTrash className="text-xs" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="w-32 h-32 flex items-center justify-center border-2 border-dashed border-light-300 rounded-lg">
                                                <span className="text-light-400">لا توجد صورة</span>
                                            </div>
                                        )}

                                        <div className="flex flex-col items-center">
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={handleImageChange}
                                                accept="image/jpeg, image/png, image/webp"
                                                className="hidden"
                                                id="brandImage"
                                            />
                                            <label
                                                htmlFor="brandImage"
                                                className="flex items-center gap-2 px-4 py-2 bg-light-100 text-light-700 rounded-lg cursor-pointer hover:bg-light-200 transition-colors"
                                            >
                                                <FaUpload />
                                                {previewUrl ? 'تغيير الصورة' : 'اختر صورة'}
                                            </label>
                                            <p className="mt-1 text-xs text-light-500">JPEG, PNG, WebP (الحد الأقصى 2MB)</p>
                                        </div>
                                    </div>

                                    {formik.touched.imageFile && formik.errors.imageFile && (
                                        <p className="mt-2 text-sm text-red-600 text-center">{formik.errors.image}</p>
                                    )}
                                </div>

                                {/* Brand Name */}
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-light-700 mb-2">
                                        اسم العلامة التجارية *
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formik.values.name}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${formik.touched.name && formik.errors.name ? 'border-red-500' : 'border-light-300'
                                            }`}
                                        placeholder="أدخل اسم العلامة التجارية"
                                        disabled={formik.isSubmitting}
                                        autoFocus
                                    />
                                    {formik.touched.name && formik.errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{formik.errors.name}</p>
                                    )}
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-light-200">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    disabled={formik.isSubmitting}
                                    className="px-4 py-2 border border-light-300 text-light-700 rounded-lg hover:bg-light-100 transition-colors disabled:bg-light-100 disabled:text-light-400"
                                >
                                    إلغاء
                                </button>
                                <button
                                    type="submit"
                                    disabled={formik.isSubmitting}
                                    className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:bg-light-400"
                                >
                                    {formik.isSubmitting ? (
                                        <FaSpinner className="animate-spin" />
                                    ) : (
                                        <FaSave />
                                    )}
                                    {formik.isSubmitting ? 'جاري الحفظ...' : 'حفظ'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BrandFormModal;