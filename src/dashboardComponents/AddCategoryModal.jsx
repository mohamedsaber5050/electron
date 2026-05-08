import { useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { addCategoryAsync } from '../store/slices/categorySlice';
import { FiLoader } from 'react-icons/fi';
import { MdErrorOutline } from "react-icons/md";
import { CiImageOn } from "react-icons/ci";

const AddCategoryModal = ({ onClose, onSuccess }) => {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const [previewImage, setPreviewImage] = useState(null);

    // Validation schema
    const validationSchema = Yup.object({
        name: Yup.string()
            .required('اسم التصنيف مطلوب')
            .min(3, 'يجب أن يحتوي الاسم على 3 أحرف على الأقل'),
        description: Yup.string(),
        imageFile: Yup.mixed()
            .required('صورة التصنيف مطلوبة')
            .test('fileType', 'يجب أن تكون الصورة من نوع JPG أو PNG', (value) => {
                return value && ['image/jpeg', 'image/png', 'image/jpg'].includes(value.type);
            })
    });

    // Formik setup
    const formik = useFormik({
        initialValues: {
            name: '',
            description: '',
            imageFile: null
        },
        validationSchema,
        onSubmit: (values) => {
            dispatch(addCategoryAsync({ token, body: values }));
            onSuccess();
        }
    });

    // Handle image changes
    const handleImageChange = (e) => {
        const file = e.currentTarget.files[0];
        if (file) {
            formik.setFieldValue('imageFile', file);
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden">
                <div className="flex justify-between items-center p-5 bg-primary-50 border-b">
                    <h3 className="text-xl font-bold text-primary-800">إضافة تصنيف جديد</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-danger-500 transition-colors"
                    >
                        <FaTimes className="text-lg" />
                    </button>
                </div>

                <form onSubmit={formik.handleSubmit} className="p-5">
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
                            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${formik.touched.name && formik.errors.name
                                ? 'border-danger-500'
                                : 'border-gray-300'
                                }`}
                            placeholder="أدخل اسم التصنيف"
                        />
                        {formik.touched.name && formik.errors.name && (
                            <p className="mt-1.5 text-sm text-danger-500 flex items-center gap-2">
                                <MdErrorOutline />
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
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            rows="3"
                            placeholder="أدخل وصف التصنيف (اختياري)"
                        ></textarea>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            صورة التصنيف
                            <span className="text-danger-500 mr-1">*</span>
                        </label>
                        <div className="flex items-center gap-5">
                            <div className="relative">
                                {previewImage ? (
                                    <div className="relative group">
                                        <img
                                            src={previewImage}
                                            alt="Preview"
                                            className="w-20 h-20 rounded-xl object-contain border border-gray-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPreviewImage(null);
                                                formik.setFieldValue('imageFile', null);
                                            }}
                                            className="absolute -top-2 -right-2 bg-danger-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <FaTimes className="text-xs" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl w-20 h-20 flex items-center justify-center text-gray-400">
                                        <CiImageOn className="h-6 w-6 font-extrabold"  />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1">
                                <input
                                    type="file"
                                    id="image-upload"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                                <label
                                    htmlFor="image-upload"
                                    className="block px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer transition-colors text-center"
                                >
                                    اختر صورة
                                </label>
                                {formik.touched.imageFile && formik.errors.imageFile && (
                                    <p className="mt-1.5 text-sm text-danger-500 flex items-center gap-2">
                                        <MdErrorOutline />
                                        {formik.errors.imageFile}
                                    </p>
                                )}
                                <p className="mt-2 text-xs text-gray-500">الصيغ المدعومة: JPG, PNG. الحجم الأقصى: 2MB</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            إلغاء
                        </button>
                        <button
                            type="submit"
                            className="px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium shadow-md shadow-primary-600/20"
                            disabled={formik.isSubmitting}
                        >
                            {formik.isSubmitting ? (
                                <span className="flex items-center gap-2">
                                    <FiLoader className="animate-spin" />
                                    جاري الحفظ...
                                </span>
                            ) : 'حفظ التصنيف'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCategoryModal;