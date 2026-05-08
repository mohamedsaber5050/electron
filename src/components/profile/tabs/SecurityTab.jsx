// src/components/profile/tabs/SecurityTab.jsx
import { motion } from 'framer-motion';
import { FaLock, FaEye, FaEyeSlash, FaCheckCircle } from 'react-icons/fa';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { changePassAsync } from '../../../store/slices/authSlice';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const SecurityTab = () => {
    const dispatch = useDispatch();
    const { isLoading, error, message, statusCode } = useSelector(state => state.auth);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [success, setSuccess] = useState(false);

    // Validation schema with the exact requirements provided
    const validationSchema = Yup.object({
        currentPassword: Yup.string()
            .required('كلمة المرور الحالية مطلوبة'),
        newPassword: Yup.string()
            .required('كلمة المرور الجديدة مطلوبة')
            .min(8, 'يجب أن تكون كلمة المرور 8 أحرف على الأقل')
            .matches(/[A-Z]/, 'يجب أن تحتوي كلمة المرور على حرف كبير واحد على الأقل')
            .matches(/[a-z]/, 'يجب أن تحتوي كلمة المرور على حرف صغير واحد على الأقل')
            .matches(/[0-9]/, 'يجب أن تحتوي كلمة المرور على رقم واحد على الأقل')
            .matches(/[@$!%*?&]/, 'يجب أن تحتوي كلمة المرور على رمز خاص واحد على الأقل'),
        confirmNewPassword: Yup.string()
            .required('تأكيد كلمة المرور مطلوب')
            .oneOf([Yup.ref('newPassword')], 'كلمتا المرور غير متطابقتين')
    });

    const formik = useFormik({
        initialValues: {
            currentPassword: '',
            newPassword: '',
            confirmNewPassword: ''
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                const token = localStorage.getItem("electronToken");
                const result = await dispatch(changePassAsync({
                    body: values,
                    token
                })).unwrap();

                if (result.statusCode === 200) {
                    setSuccess(true);
                    formik.resetForm();

                    // Reset success message after 3 seconds
                    setTimeout(() => {
                        setSuccess(false);
                        setShowChangePassword(false);
                    }, 3000);
                }
            } catch (error) {
                console.error('Password change failed:', error);
            }
        }
    });

    const toggleChangePassword = () => {
        setShowChangePassword(!showChangePassword);
        formik.resetForm();
        setSuccess(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-sm p-6"
        >
            <h2 className="text-xl font-bold mb-6">الأمان</h2>

            <div className="space-y-6">
                {/* Password Section */}
                <div className="border rounded-lg p-4 border-light-200">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="font-medium">كلمة المرور</h3>
                        <button
                            onClick={toggleChangePassword}
                            className="text-sm px-3 py-1 rounded bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors"
                        >
                            {showChangePassword ? 'إلغاء' : 'تغيير'}
                        </button>
                    </div>

                    {!showChangePassword ? (
                        <div className="flex items-center text-light-600">
                            <FaLock className="ml-2" />
                            ***********
                        </div>
                    ) : (
                        <motion.form
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            onSubmit={formik.handleSubmit}
                            className="mt-4 space-y-4"
                        >
                            {success && (
                                <div className="p-3 bg-success-50 text-success-700 rounded-lg flex items-center">
                                    <FaCheckCircle className="ml-2" />
                                    <span>{message || 'تم تغيير كلمة المرور بنجاح'}</span>
                                </div>
                            )}

                            {error && statusCode !== 200 && (
                                <div className="p-3 bg-danger-50 text-danger-700 rounded-lg">
                                    {error.message || 'حدث خطأ أثناء تغيير كلمة المرور'}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-light-700 mb-1">
                                    كلمة المرور الحالية
                                </label>
                                <div className="relative">
                                    <input
                                        type={showCurrentPassword ? "text" : "password"}
                                        name="currentPassword"
                                        value={formik.values.currentPassword}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${formik.touched.currentPassword && formik.errors.currentPassword ? 'border-danger-500' : 'border-light-300'
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-500"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    >
                                        {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                                {formik.touched.currentPassword && formik.errors.currentPassword && (
                                    <p className="mt-1 text-sm text-danger-600">{formik.errors.currentPassword}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-light-700 mb-1">
                                    كلمة المرور الجديدة
                                </label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        name="newPassword"
                                        value={formik.values.newPassword}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${formik.touched.newPassword && formik.errors.newPassword ? 'border-danger-500' : 'border-light-300'
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-500"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                    >
                                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                                {formik.touched.newPassword && formik.errors.newPassword && (
                                    <p className="mt-1 text-sm text-danger-600">{formik.errors.newPassword}</p>
                                )}

                                {/* Password validation rules */}
                                {formik.values.newPassword && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="mt-2 space-y-3 text-xs text-light-700"
                                    >
                                        {[
                                            { label: "يجب أن تحتوي على حرف كبير واحد على الأقل", test: /[A-Z]/ },
                                            { label: "يجب أن تحتوي على حرف صغير واحد على الأقل", test: /[a-z]/ },
                                            { label: "يجب أن تحتوي على رقم واحد على الأقل", test: /[0-9]/ },
                                            { label: "يجب أن تحتوي على رمز خاص واحد على الأقل (@$!%*?&)", test: /[@$!%*?&]/ },
                                            { label: "يجب أن تكون 8 أحرف على الأقل", test: /.{8,}/ },
                                        ].map((rule, index) => {
                                            const passed = rule.test.test(formik.values.newPassword);
                                            return (
                                                <div key={index} className="flex items-center gap-2">
                                                    {passed ? (
                                                        <FaCheckCircle className="text-success-500 w-4 h-4" />
                                                    ) : (
                                                        <span className="w-4 h-4 border border-light-400 rounded-full" />
                                                    )}
                                                    <span className={passed ? "text-success-600" : "text-light-600"}>
                                                        {rule.label}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </motion.div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-light-700 mb-1">
                                    تأكيد كلمة المرور الجديدة
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmNewPassword"
                                        value={formik.values.confirmNewPassword}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${formik.touched.confirmNewPassword && formik.errors.confirmNewPassword ? 'border-danger-500' : 'border-light-300'
                                            }`}
                                    />
                                    <button
                                        type="button"
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-500"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                                {formik.touched.confirmNewPassword && formik.errors.confirmNewPassword && (
                                    <p className="mt-1 text-sm text-danger-600">{formik.errors.confirmNewPassword}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || !formik.isValid}
                                className="w-full py-2 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                            </button>
                        </motion.form>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default SecurityTab;