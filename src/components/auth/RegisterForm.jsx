import { useFormik } from 'formik'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa6'
import { motion, AnimatePresence } from 'framer-motion'
import { containerVariants, itemVariants } from './../../services/variants'
import { useDispatch } from 'react-redux'
import { registerAsync } from '../../store/slices/authSlice'
import { useSelector } from 'react-redux'
import { boolean, object, ref, string } from 'yup'
import { FaCheckCircle } from 'react-icons/fa'

const errorVariants = {
    hidden: { opacity: 0, height: 0 },
    visible: { opacity: 1, height: 'auto' }
}

const successVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
}

const validationSchema = object({
    firstName: string()
        .required('الاسم الأول مطلوب')
        .min(2, 'الاسم يجب أن يحتوي على حرفين على الأقل'),

    lastName: string()
        .required('الاسم الأخير مطلوب')
        .min(2, 'الاسم يجب أن يحتوي على حرفين على الأقل'),

    email: string()
        .required('البريد الإلكتروني مطلوب')
        .email('يرجى إدخال بريد إلكتروني صالح'),

    password: string()
        .required('كلمة المرور مطلوبة')
        .min(8, 'يجب أن تكون كلمة المرور 8 أحرف على الأقل')
        .matches(/[A-Z]/, 'يجب أن تحتوي كلمة المرور على حرف كبير واحد على الأقل')
        .matches(/[a-z]/, 'يجب أن تحتوي كلمة المرور على حرف صغير واحد على الأقل')
        .matches(/[0-9]/, 'يجب أن تحتوي كلمة المرور على رقم واحد على الأقل')
        .matches(/[@$!%*?&]/, 'يجب أن تحتوي كلمة المرور على رمز خاص واحد على الأقل'),


    confirmPassword: string()
        .required('يرجى تأكيد كلمة المرور')
        .oneOf([ref('password'), null], 'كلمتا المرور غير متطابقتين'),

    // agreeToTerms: boolean()
    //     .oneOf([true], 'يجب الموافقة على الشروط والأحكام'),
});

export default function RegisterForm({ setActiveTab, email, setEmail }) {
    const [error, setError] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const dispatch = useDispatch()
    const state = useSelector((state => state.auth))

    const formik = useFormik({
        initialValues: {
            firstName: '',
            lastName: '',
            email: email || '',
            password: '',
            confirmPassword: '',
            // agreeToTerms: false,
        },
        validationSchema,
        onSubmit: async (values) => {
            setIsLoading(true)
            setError(null)
            try {
                // const { agreeToTerms, ...submitValues } = values;
                const { ...submitValues } = values;
                const response = await dispatch(registerAsync({ body: submitValues }));
                // Access error from payload if registration failed
                if (response?.payload?.statusCode >= 400 && response?.payload?.statusCode <= 404) {
                    const msg = response.payload.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                    setError(msg);
                } else {
                    setIsSubmitted(true);
                }
            } catch (err) {
                setError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.')
            } finally {
                setIsLoading(false)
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

            {isSubmitted ? (
                <motion.div
                    className="space-y-4 text-center"
                    initial="hidden"
                    animate="visible"
                    variants={successVariants}
                >
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-100">
                        <FaCheckCircle className="h-8 w-8 text-success-600" />
                    </div>
                    <h3 className="text-lg font-medium text-light-900">
                        تم إنشاء حسابك بنجاح!
                    </h3>
                    <p className="text-sm text-light-600 px-4">
                        لقد أرسلنا رابط تفعيل إلى بريدك الإلكتروني. يرجى التحقق من صندوق الوارد لتتمكن من تسجيل الدخول.
                    </p>
                    <motion.div
                        className="pt-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <button
                            onClick={() => setActiveTab("login")}
                            className="text-sm font-medium bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                        >
                            الانتقال لتسجيل الدخول
                        </button>
                    </motion.div>
                </motion.div>
            ) : (
                <>
                    <motion.div className="grid grid-cols-1 gap-4 sm:grid-cols-2" variants={itemVariants}>
                        <div className="space-y-2">
                            <label htmlFor="firstName" className="block text-sm font-medium text-light-700">
                                الاسم الأول
                            </label>
                            <motion.div variants={itemVariants}>
                                <input
                                    id="firstName"
                                    name="firstName"
                                    type="text"
                                    autoComplete="given-name"
                                    placeholder="الاسم الأول"
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    value={formik.values.firstName}
                                    className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-all placeholder-light-600 focus:outline-none ${formik.touched.firstName && formik.errors.firstName
                                        ? 'border-danger-300 bg-danger-50/50 focus:border-danger-500 focus:ring-1 focus:ring-danger-500'
                                        : 'border-light-300 bg-white/25 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                                        }`}
                                />
                                <AnimatePresence>
                                    {formik.touched.firstName && formik.errors.firstName && (
                                        <motion.p
                                            className="text-xs text-danger-600"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {formik.errors.firstName}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="lastName" className="block text-sm font-medium text-light-700">
                                الاسم الأخير
                            </label>
                            <motion.div variants={itemVariants}>
                                <input
                                    id="lastName"
                                    name="lastName"
                                    type="text"
                                    autoComplete="family-name"
                                    placeholder="الاسم الأخير"
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    value={formik.values.lastName}
                                    className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-all placeholder-light-600 focus:outline-none ${formik.touched.lastName && formik.errors.lastName
                                        ? 'border-danger-300 bg-danger-50/50 focus:border-danger-500 focus:ring-1 focus:ring-danger-500'
                                        : 'border-light-300 bg-white/25 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                                        }`}
                                />
                                <AnimatePresence>
                                    {formik.touched.lastName && formik.errors.lastName && (
                                        <motion.p
                                            className="text-xs text-danger-600"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {formik.errors.lastName}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </div>
                    </motion.div>

                    <motion.div className="space-y-2" variants={itemVariants}>
                        <label htmlFor="email" className="block text-sm font-medium text-light-700">
                            البريد الإلكتروني
                        </label>
                        <motion.div variants={itemVariants}>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="example@example.com"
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

                    <motion.div className="grid grid-cols-1 gap-4 sm:grid-cols-2" variants={itemVariants}>
                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-sm font-medium text-light-700">
                                كلمة المرور
                            </label>
                            <motion.div variants={itemVariants}>
                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="كلمة المرور"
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
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-light-">
                                تأكيد كلمة المرور
                            </label>
                            <motion.div variants={itemVariants}>
                                <div className="relative">
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="تأكيد كلمة المرور"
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
                        </div>
                    </motion.div>
                    <motion.div className="mt-2 space-y-3 text-xs text-light-700">
                        {[
                            { label: "يجب أن تحتوي على حرف كبير واحد على الأقل", test: /[A-Z]/ },
                            { label: "يجب أن تحتوي على حرف صغير واحد على الأقل", test: /[a-z]/ },
                            { label: "يجب أن تحتوي على رقم واحد على الأقل", test: /[0-9]/ },
                            { label: "يجب أن تحتوي على رمز خاص واحد على الأقل (@$!%*?&)", test: /[@$!%*?&]/ },
                            { label: "يجب أن تكون 8 أحرف على الأقل", test: /.{8,}/ },
                        ].map((rule, index) => {
                            const passed = rule.test.test(formik.values.password);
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

{/* 
                    <motion.div className="flex items-start" variants={itemVariants}>
                        <div className="flex h-5 items-center">
                            <motion.input
                                id="agreeToTerms"
                                name="agreeToTerms"
                                type="checkbox"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                checked={formik.values.agreeToTerms}
                                className="h-4 w-4 rounded border-light-300 text-primary-600 focus:ring-primary-500"
                                whileTap={{ scale: 0.95 }}
                            />
                        </div>
                        <div className="mr-3 text-sm">
                            <label htmlFor="agreeToTerms" className="font-medium text-light-700">
                                أوافق على{' '}
                                <motion.span whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                    <Link
                                        href="/terms"
                                        className="text-primary-600 hover:text-primary-500"
                                    >
                                        شروط الخدمة
                                    </Link>
                                </motion.span>{' '}
                                و{' '}
                                <motion.span whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                    <Link
                                        href="/privacy"
                                        className="text-primary-600 hover:text-primary-500"
                                    >
                                        سياسة الخصوصية
                                    </Link>
                                </motion.span>
                            </label>
                            <AnimatePresence>
                                {formik.touched.agreeToTerms && formik.errors.agreeToTerms && (
                                    <motion.p
                                        className="mt-1 text-xs text-danger-600"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {formik.errors.agreeToTerms}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div> */}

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
                                    جاري إنشاء الحساب...
                                </motion.span>
                            ) : (
                                'إنشاء حساب'
                            )}
                        </motion.button>
                    </motion.div>
                </>
            )}
        </motion.form>
    )
}