import { useFormik } from 'formik'
import { useState } from 'react'
import { FaEye, FaEyeSlash } from 'react-icons/fa6'
import { motion, AnimatePresence } from 'framer-motion'
import { containerVariants, itemVariants } from './../../services/variants'
import { useDispatch } from 'react-redux'
import { loginAsync } from '../../store/slices/authSlice'
import { useSelector } from 'react-redux'
import { object, string } from 'yup'

const errorVariants = {
    hidden: { opacity: 0, height: 0 },
    visible: { opacity: 1, height: 'auto' }
}

const validationSchema = object({
    emailOrPhone: string()
        .email('يرجى إدخال بريد إلكتروني صالح')
        .required('البريد الإلكتروني مطلوب'),
    password: string()
        .min(6, 'يجب أن تكون كلمة المرور 6 أحرف على الأقل')
        .required('كلمة المرور مطلوبة'),
});


export default function LoginForm({ setActiveTab, setIsOpen, setEmail, email }) {
    const [error, setError] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const dispatch = useDispatch()
    const state = useSelector((state) => state.auth)
    const formik = useFormik({
        initialValues: {
            emailOrPhone: email || '',
            password: '',
        },
        validationSchema: validationSchema,
        onSubmit: async (values) => {
            setIsLoading(true);
            setError(null);
            try {
                const resultAction = await dispatch(loginAsync({ body: values }));

                // Check if rejected
                if (loginAsync.rejected.match(resultAction)) {
                    const payload = resultAction.payload;

                    if ([400, 401, 402, 403, 404].includes(payload?.statusCode)) {
                        setError(payload?.message || 'بيانات تسجيل الدخول غير صحيحة.');
                    } else {
                        setError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
                    }
                } else {
                    // Success login
                    setIsOpen(); // Close modal
                }
            } catch (err) {
                console.error(err);
                setError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
            } finally {
                setIsLoading(false);
            }
        },
    })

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
                <label htmlFor="emailOrPhone" className="block text-sm font-medium text-light-700">
                    عنوان البريد الإلكتروني
                </label>
                <motion.div variants={itemVariants}>
                    <input
                        id="emailOrPhone"
                        name="emailOrPhone"
                        type="email"
                        placeholder="أدخل بريدك الإلكتروني"
                        onChange={(e) => {
                            formik.handleChange(e); // Update formik state
                            setEmail(e.target.value); // Update parent state
                        }}
                        onBlur={formik.handleBlur}
                        value={formik.values.email}
                        className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-all placeholder-light-600 focus:outline-none ${formik.touched.email && formik.errors.email
                            ? 'border-danger-300 bg-danger-50/50 focus:border-danger-500 focus:ring-1 focus:ring-danger-500'
                            : 'border-light-300 bg-white/25 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                            }`}
                    />
                    <AnimatePresence>
                        {formik.touched.email && formik.errors.email && (
                            <motion.p
                                className="text-xs text-danger-600"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {formik.errors.email}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>

            <motion.div className="space-y-2" variants={itemVariants}>
                <label htmlFor="password" className="block text-sm font-medium text-light-700">
                    كلمة المرور
                </label>
                <motion.div variants={itemVariants}>
                    <div className="relative">
                        <input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            placeholder="أدخل كلمة المرور"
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

            <motion.div
                className="flex items-center justify-between"
                variants={itemVariants}
            >
                <div className="flex items-center">
                    <motion.input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        className="h-4 w-4 rounded border-light-300 text-primary-600 focus:ring-primary-500"
                        whileTap={{ scale: 0.95 }}
                    />
                    <label htmlFor="remember-me" className="ms-2 text-xs text-light-700">
                        تذكرني
                    </label>
                </div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <button
                        type="button"
                        onClick={() => setActiveTab("forgetPassword")}
                        className="text-xs font-medium text-primary-600 hover:text-primary-500"
                    >
                        نسيت كلمة المرور؟
                    </button>
                </motion.div>
            </motion.div>

            <motion.div variants={itemVariants}>
                <motion.button
                    type="submit"
                    disabled={isLoading}
                    className={`flex w-full justify-center rounded-lg py-2 px-4 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-600 ${isLoading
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
                            جاري تسجيل الدخول...
                        </motion.span>
                    ) : (
                        'تسجيل الدخول'
                    )}
                </motion.button>
            </motion.div>
        </motion.form>
    )
}