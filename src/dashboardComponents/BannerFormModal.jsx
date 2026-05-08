import React, { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { addBannerAsync, updateBannerAsync } from '../store/slices/bannerSlice';

const BannerFormModal = ({ isOpen, onClose, bannerId, onSuccess }) => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const bannerState = useSelector(state => state.banner);

    // Predefined banner locations
    const bannerLocations = [
        { id: 'home1', name: 'أعلى الصفحة الرئيسية' },
        { id: 'home2', name: 'أسفل الصفحة الرئيسية' },
        // { id: 'shop', name: 'صفحة المتجر' },
        { id: 'contact', name: 'صفحة اتصل بنا' },
        { id: 'category', name: 'صفحات التصنيفات' },
        { id: 'brand', name: 'صفحات الماركات' },
        // { id: 'checkout', name: 'صفحة الدفع' },
    ];

    // Form validation schema
    const validationSchema = Yup.object({
        name: Yup.string()
            .required('يرجى اختيار موقع البانر')
            .oneOf(
                bannerLocations.map(loc => loc.id),
                'الموقع المحدد غير صالح'
            )
    });

    const formik = useFormik({
        initialValues: {
            name: ''
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                if (bannerId) {
                    // Update existing banner
                    await dispatch(updateBannerAsync({
                        body: { id: bannerId, name: values.name },
                        token
                    })).unwrap();
                    formik.setStatus({ type: 'success', message: 'تم تحديث البانر بنجاح' });
                } else {
                    // Create new banner
                    await dispatch(addBannerAsync({
                        body: { name: values.name },
                        token
                    })).unwrap();
                    formik.setStatus({ type: 'success', message: 'تم إنشاء البانر بنجاح' });
                }

                if (onSuccess) {
                    setTimeout(() => {
                        onSuccess();
                        onClose();
                    }, 1500);
                }
            } catch (error) {
                formik.setStatus({
                    type: 'error',
                    message: error.message || 'حدث خطأ أثناء معالجة الطلب'
                });
            }
        }
    });

    // Initialize form when modal opens or bannerId changes
    useEffect(() => {
        if (isOpen) {
            formik.resetForm();
            formik.setStatus(null);

            if (bannerId && bannerState.banners) {
                const banner = bannerState.banners.find(b => b.id === bannerId);
                if (banner) {
                    formik.setFieldValue('name', banner.name);
                }
            }
        }
    }, [isOpen, bannerId, bannerState.banners]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md transform transition-all duration-300 scale-95 animate-fade-in">
                {/* Header with gradient */}
                <div className="bg-gradient-to-r from-light-300 to-light-300 p-5 flex justify-between items-center rounded-t-xl">
                    <div>
                        <h2 className="text-xl font-bold text-light-800">
                            {bannerId ? 'تعديل موقع البانر' : 'إضافة موقع بانر جديد'}
                        </h2>
                        <p className="text-light-800 text-sm mt-1">
                            {bannerId ? 'تعديل موقع البانر الحالي' : 'اختر الموقع الذي سيظهر فيه البانر'}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-light-700 hover:text-danger-600 transition-colors"
                    >
                        <FaTimes className="text-xl" />
                    </button>
                </div>

                {/* Form body */}
                <form onSubmit={formik.handleSubmit} className="p-6">
                    <div className="mb-6">
                        <label htmlFor="name" className="block text-lg font-medium text-light-800 mb-3">
                            موقع البانر
                        </label>

                        <div className="relative">
                            <select
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all appearance-none ${formik.touched.name && formik.errors.name
                                        ? 'border-danger-500 focus:ring-danger-500'
                                        : 'border-light-300 hover:border-primary-400 focus:ring-primary-300'
                                    }`}
                            >
                                <option value="">اختر موقع البانر</option>
                                {bannerLocations.map((location) => (
                                    <option key={location.id} value={location.id}>
                                        {location.name}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-3">
                                <svg className="w-5 h-5 text-light-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                </svg>
                            </div>
                        </div>

                        {formik.touched.name && formik.errors.name && (
                            <p className="text-danger-500 text-sm mt-2">
                                {formik.errors.name}
                            </p>
                        )}
                    </div>

                    {/* Status messages */}
                    {formik.status && (
                        <div className={`mb-6 p-4 rounded-xl ${formik.status.type === 'success'
                                ? 'bg-green-50 border-l-4 border-green-500 text-green-700'
                                : 'bg-red-50 border-l-4 border-red-500 text-red-700'
                            }`}>
                            <p className="font-medium">{formik.status.message}</p>
                        </div>
                    )}

                    {/* Action buttons */}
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
                            disabled={formik.isSubmitting}
                        >
                            {formik.isSubmitting ? (
                                <>
                                    <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white me-2"></span>
                                    جاري الحفظ...
                                </>
                            ) : bannerId ? 'تحديث الموقع' : 'إضافة الموقع'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BannerFormModal;