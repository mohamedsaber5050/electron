import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaEye, FaEyeSlash } from 'react-icons/fa6'
import { FiCheckCircle } from 'react-icons/fi'
import { containerVariants, itemVariants } from '../../services/variants'
import { useDispatch } from 'react-redux'
import { resetPassAsync } from '../../store/slices/authSlice'

const errorVariants = {
    hidden: { opacity: 0, height: 0 },
    visible: { opacity: 1, height: 'auto' }
}

export default function ResetPasswordForm({ onSuccess, setActiveTab, email, setEmail }) {
    const [error, setError] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const dispatch = useDispatch()
    const formik = useFormik({
        initialValues: {
            email: email || '',
            password: '',
            confirmPassword: '',
        },
        validationSchema: Yup.object({
            password: Yup.string()
                .min(8, 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل')
                .matches(
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                    'يجب أن تحتوي كلمة المرور على حرف كبير وحرف صغير ورقم ورمز خاص واحد على الأقل'
                )
                .required('كلمة المرور مطلوبة'),
            confirmPassword: Yup.string()
                .oneOf([Yup.ref('password')], 'كلمات المرور غير متطابقة')
                .required('يرجى تأكيد كلمة المرور')
        }),
        onSubmit: async (values) => {
            setIsLoading(true)
            setError(null)
            try {
                const resultAction = await dispatch(
                    resetPassAsync({
                        body: {
                            email: values.email,
                            password: values.password,
                            confirmPassword: values.confirmPassword
                        }
                    })
                );

                if (resetPassAsync.rejected.match(resultAction)) {
                    const payload = resultAction.payload;
                    setError(payload?.message || 'فشل إعادة تعيين كلمة المرور. يرجى المحاولة مرة أخرى.');
                } else {
                    setIsSuccess(true);
                    onSuccess?.();
                }
            } catch (err) {
                setError('فشل إعادة تعيين كلمة المرور. يرجى المحاولة مرة أخرى.')
            } finally {
                setIsLoading(false)
            }
        },
    })

    if (isSuccess) {
        return (
            <motion.div
                className="space-y-4 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-100">
                    <FiCheckCircle className="h-6 w-6 text-success-600" />
                </div>
                <h3 className="text-lg font-medium text-light-900">
                    تم إعادة تعيين كلمة المرور بنجاح
                </h3>
                <p className="text-sm text-light-600">
                    تم تحديث كلمة المرور الخاصة بك. يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة.
                </p>
                <motion.div
                    className="pt-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <button
                        onClick={() => setActiveTab("login")}
                        className="text-sm font-medium text-primary-600 hover:text-primary-500"
                    >
                        العودة لتسجيل الدخول
                    </button>
                </motion.div>
            </motion.div>
        )
    }

    return (
        <motion.form
            className="space-y-4 text-right"
            dir="rtl"
            onSubmit={formik.handleSubmit}
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <AnimatePresence>
                {error && (
                    <motion.div
                        key="error-message"
                        className="rounded-lg bg-danger-500/10 p-4"
                        variants={errorVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                    >
                        <div className="flex items-center gap-2 text-sm text-danger-600">
                            <div className="flex-1">
                                <h3 className="font-medium">{error}</h3>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div className="space-y-2" variants={itemVariants}>
                <label htmlFor="password" className="block text-sm font-medium text-light-700">
                    كلمة المرور الجديدة
                </label>
                <motion.div variants={itemVariants}>
                    <div className="relative">
                        <input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="أدخل كلمة المرور الجديدة"
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            value={formik.values.password}
                            className={`block w-full rounded-lg border px-3 py-2 pl-10 text-sm shadow-sm transition-all placeholder-light-600 focus:outline-none ${formik.touched.password && formik.errors.password
                                ? 'border-danger-300 bg-danger-50/50 focus:border-danger-500 focus:ring-1 focus:ring-danger-500'
                                : 'border-light-300 bg-white/25 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                                }`}
                        />
                        <motion.button
                            type="button"
                            className="absolute left-2 top-1/2 -translate-y-1/2 p-1 text-light-500 hover:text-light-700"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                            whileTap={{ scale: 0.9 }}
                        >
                            {showPassword ? (
                                <FaEyeSlash className="h-4 w-4" />
                            ) : (
                                <FaEye className="h-4 w-4" />
                            )}
                        </motion.button>
                    </div>
                    <AnimatePresence>
                        {formik.touched.password && formik.errors.password && (
                            <motion.p
                                className="text-xs text-danger-600"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {formik.errors.password}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>

            <motion.div className="space-y-2" variants={itemVariants}>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-light-700">
                    تأكيد كلمة المرور الجديدة
                </label>
                <motion.div variants={itemVariants}>
                    <div className="relative">
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="تأكيد كلمة المرور الجديدة"
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            value={formik.values.confirmPassword}
                            className={`block w-full rounded-lg border px-3 py-2 pl-10 text-sm shadow-sm transition-all placeholder-light-600 focus:outline-none ${formik.touched.confirmPassword && formik.errors.confirmPassword
                                ? 'border-danger-300 bg-danger-50/50 focus:border-danger-500 focus:ring-1 focus:ring-danger-500'
                                : 'border-light-300 bg-white/25 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                                }`}
                        />
                        <motion.button
                            type="button"
                            className="absolute left-2 top-1/2 -translate-y-1/2 p-1 text-light-500 hover:text-light-700"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            aria-label={showConfirmPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                            whileTap={{ scale: 0.9 }}
                        >
                            {showConfirmPassword ? (
                                <FaEyeSlash className="h-4 w-4" />
                            ) : (
                                <FaEye className="h-4 w-4" />
                            )}
                        </motion.button>
                    </div>
                    <AnimatePresence>
                        {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                            <motion.p
                                className="text-xs text-danger-600"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {formik.errors.confirmPassword}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>

            <motion.div variants={itemVariants}>
                <motion.button
                    type="submit"
                    disabled={isLoading}
                    className={`flex w-full justify-center rounded-lg py-2 px-4 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${isLoading
                        ? 'bg-primary-400 cursor-not-allowed'
                        : 'bg-primary-600 hover:bg-primary-700'
                        }`}
                    whileHover={!isLoading ? { scale: 1.02 } : {}}
                    whileTap={!isLoading ? { scale: 0.98 } : {}}
                >
                    {isLoading ? (
                        <motion.span
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        >
                            جاري إعادة تعيين كلمة المرور...
                        </motion.span>
                    ) : (
                        'إعادة تعيين كلمة المرور'
                    )}
                </motion.button>
            </motion.div>

            <motion.div
                className="text-center text-sm text-light-600"
                variants={itemVariants}
            >
                تذكرت كلمة المرور؟{' '}
                <motion.span whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <button
                        onClick={() => setActiveTab("login")}
                        className="font-medium text-primary-600 hover:text-primary-500"
                    >
                        تسجيل الدخول
                    </button>
                </motion.span>
            </motion.div>
        </motion.form>
    )
}