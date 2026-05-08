import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { FaTimes, FaTrash, FaUpload } from 'react-icons/fa';
import { FiLoader } from 'react-icons/fi';
import { MdErrorOutline } from 'react-icons/md';
import { CiImageOn } from 'react-icons/ci';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { updateCategoryAsync } from '../store/slices/categorySlice';

const EditCategoryModal = ({ category, token, onClose, onSuccess }) => {
    const dispatch = useDispatch();

    // Validation schema
    const validationSchema = Yup.object({
        name: Yup.string()
            .required('اسم التصنيف مطلوب')
            .min(3, 'يجب أن يحتوي الاسم على 3 أحرف على الأقل')
            .max(50, 'يجب أن لا يتجاوز الاسم 50 حرفاً'),
        description: Yup.string()
            .max(200, 'يجب أن لا يتجاوز الوصف 200 حرفاً'),
        imageFile: Yup.mixed()
            .nullable()
            .test('fileType', 'يجب أن تكون الصورة من نوع JPG أو PNG أو WebP', (value) => {
                if (!value) return true; // No file is acceptable
                return ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(value.type);
            })
            .test('fileSize', 'حجم الصورة يجب أن يكون أقل من 2MB', (value) => {
                if (!value) return true; // No file is acceptable
                return value.size <= 2 * 1024 * 1024;
            })
    });

    // Formik setup
    const formik = useFormik({
        initialValues: {
            id: category.id || "",
            name: category.name || '',
            description: category.description || '',
            imageFile: null,
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                await dispatch(updateCategoryAsync({
                    body: values,
                    token
                })).unwrap();

                onSuccess();
            } catch (error) {
                formik.setStatus({
                    type: 'error',
                    message: error.message || 'فشل تحديث التصنيف. يرجى المحاولة مرة أخرى.'
                });
            }
        }
    });

    // Initialize form data when category prop changes
    useEffect(() => {
        if (category) {
            formik.setValues({
                id: category.id,
                name: category.name || '',
                description: category.description || '',
                imageFile: null,
                removeImage: false
            });

            // Set preview image from existing URL
            if (category.image && !formik.values.removeImage) {
                formik.setFieldValue('previewImage', `https://graduation-project-saif.runasp.net/${category.image}`);
            }
        }
    }, [category]);

    // Handle image changes
    const handleImageChange = (e) => {
        const file = e.currentTarget.files[0];
        if (file) {
            formik.setFieldValue('imageFile', file);
            formik.setFieldValue('removeImage', false);
            formik.setFieldValue('previewImage', URL.createObjectURL(file));
        }
    };

    // Handle image removal
    const handleRemoveImage = () => {
        formik.setFieldValue('imageFile', null);
        formik.setFieldValue('previewImage', null);
        formik.setFieldValue('removeImage', true);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden transform transition-all duration-300 scale-[0.98] hover:scale-100">
                <div className="flex justify-between items-center p-5 bg-primary-50 border-b border-primary-200">
                    <h3 className="text-xl font-bold text-primary-800">تعديل التصنيف</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-danger-500 transition-colors"
                        disabled={formik.isSubmitting}
                    >
                        <FaTimes className="text-lg" />
                    </button>
                </div>

                <form onSubmit={formik.handleSubmit} className="p-5">
                    {formik.status?.type === 'error' && (
                        <div className="mb-4 p-3 bg-danger-50 text-danger-700 rounded-lg text-sm flex items-center">
                            <MdErrorOutline className="h-5 w-5 mr-2" />
                            {formik.status.message}
                        </div>
                    )}

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            اسم التصنيف
                            <span className="text-danger-500 mr-1">*</span>
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${formik.touched.name && formik.errors.name
                                ? 'border-danger-500 ring-1 ring-danger-500'
                                : 'border-gray-300 focus:ring-primary-500'
                                }`}
                            placeholder="أدخل اسم التصنيف"
                            disabled={formik.isSubmitting}
                        />
                        {formik.touched.name && formik.errors.name && (
                            <p className="mt-1.5 text-sm text-danger-500 flex items-center">
                                <MdErrorOutline className="h-4 w-4 mr-1" />
                                {formik.errors.name}
                            </p>
                        )}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            الوصف
                        </label>
                        <textarea
                            name="description"
                            value={formik.values.description}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${formik.touched.description && formik.errors.description
                                ? 'border-danger-500 ring-1 ring-danger-500'
                                : 'border-gray-300 focus:ring-primary-500'
                                }`}
                            rows="3"
                            placeholder="أدخل وصفاً للتصنيف"
                            disabled={formik.isSubmitting}
                        ></textarea>
                        {formik.touched.description && formik.errors.description && (
                            <p className="mt-1.5 text-sm text-danger-500 flex items-center">
                                <MdErrorOutline className="h-4 w-4 mr-1" />
                                {formik.errors.description}
                            </p>
                        )}
                        <div className="flex justify-between mt-1">
                            <p className="text-xs text-gray-500">الصيغ المدعومة: JPG, PNG, WebP. الحجم الأقصى: 2MB</p>
                            <p className="text-xs text-gray-500">{formik.values.description.length}/200</p>
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            صورة التصنيف
                        </label>
                        <div className="flex items-start gap-5">
                            <div className="relative">
                                {formik.values.previewImage ? (
                                    <div className="relative group">
                                        <img
                                            src={formik.values.previewImage}
                                            alt="Preview"
                                            className="w-20 h-20 rounded-xl object-contain border-2 border-gray-200 shadow-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleRemoveImage}
                                            className="absolute -top-2 -right-2 bg-danger-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            disabled={formik.isSubmitting}
                                        >
                                            <FaTrash className="text-xs" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl w-20 h-20 flex items-center justify-center text-gray-400">
                                        <CiImageOn className="h-6 w-6" />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1">
                                <input
                                    type="file"
                                    id="image-upload"
                                    className="hidden"
                                    accept="image/jpeg, image/png, image/webp"
                                    onChange={handleImageChange}
                                    disabled={formik.isSubmitting}
                                />
                                <label
                                    htmlFor="image-upload"
                                    className={`block px-4 py-2.5 rounded-lg cursor-pointer transition-colors text-center ${formik.isSubmitting
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    <span className="flex items-center justify-center gap-2">
                                        <FaUpload />
                                        {formik.values.previewImage ? 'تغيير الصورة' : 'اختر صورة'}
                                    </span>
                                </label>
                                {formik.touched.imageFile && formik.errors.imageFile && (
                                    <p className="mt-1.5 text-sm text-danger-500 flex items-center">
                                        <MdErrorOutline className="h-4 w-4 mr-1" />
                                        {formik.errors.imageFile}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={formik.isSubmitting}
                            className={`px-5 py-2.5 rounded-lg transition-colors font-medium ${formik.isSubmitting
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            إلغاء
                        </button>
                        <button
                            type="submit"
                            disabled={formik.isSubmitting}
                            className={`px-5 py-2.5 text-white rounded-lg transition-colors font-medium shadow-md ${formik.isSubmitting
                                ? 'bg-primary-400 cursor-not-allowed'
                                : 'bg-primary-600 hover:bg-primary-700 shadow-primary-600/20'
                                }`}
                        >
                            {formik.isSubmitting ? (
                                <span className="flex items-center">
                                    <FiLoader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                                    جاري الحفظ...
                                </span>
                            ) : 'حفظ التغييرات'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditCategoryModal;