import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMail } from 'react-icons/fi'
import { containerVariants, itemVariants } from '../../services/variants'
import { forgetPassAsync } from '../../store/slices/authSlice'
import { useDispatch } from 'react-redux'

const errorVariants = {
    hidden: { opacity: 0, height: 0 },
    visible: { opacity: 1, height: 'auto' }
}

export default function ForgotPasswordForm({ onSuccess, setActiveTab, email, setEmail }) {
    const [error, setError] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const dispatch = useDispatch()
    const formik = useFormik({
        initialValues: {
            email: email || '',
        },
        validationSchema: Yup.object({
            email: Yup.string()
                .email('عنوان البريد الإلكتروني غير صالح')
                .required('البريد الإلكتروني مطلوب'),
        }),
        onSubmit: async (values) => {
            setIsLoading(true)
            setError(null)
            try {
                const response = await dispatch(forgetPassAsync({ body: values }));

                if (forgetPassAsync.rejected.match(response)) {
                    const payload = response.payload;
                    if ([400, 401, 404].includes(payload?.statusCode)) {
                        setError(payload.message || 'البريد الإلكتروني غير مسجل.');
                    } else {
                        setError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
                    }
                } else {
                    setIsSubmitted(true);
                    onSuccess?.();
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
            className="space-y-4 text-right" // Added text-right for RTL
            dir="rtl" // Ensure RTL direction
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
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-100">
                        <FiMail className="h-6 w-6 text-success-600" />
                    </div>
                    <h3 className="text-lg font-medium text-light-900">
                        تم إرسال رمز إعادة تعيين كلمة المرور
                    </h3>
                    <p className="text-sm text-light-600">
                        لقد أرسلنا رمز إعادة تعيين كلمة المرور إلى بريدك الإلكتروني. يرجى التحقق من صندوق الوارد.
                    </p>
                    <motion.div
                        className="pt-4 flex justify-center gap-4 items-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        {/* <button
                            onClick={() => setActiveTab("login")}
                            className="text-sm font-medium text-primary-600 hover:text-primary-500"
                        >
                            العودة لتسجيل الدخول
                        </button>
                        <p>أو</p> */}
                        <button
                            onClick={() => setActiveTab("verifyOTP")}
                            className="text-sm font-medium text-primary-600 hover:text-primary-500"
                        >
                            تحقق من الرمز
                        </button>
                    </motion.div>
                </motion.div>
            ) : (
                <>
                    <motion.div className="space-y-2" variants={itemVariants}>
                        <label htmlFor="email" className="block text-sm font-medium text-light-700">
                            عنوان البريد الإلكتروني
                        </label>
                        <motion.div variants={itemVariants}>
                            <div className="relative">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="أدخل بريدك الإلكتروني"
                                    onChange={(e) => {
                                        formik.handleChange(e); // Update formik state
                                        setEmail(e.target.value); // Update parent state
                                    }}
                                    onBlur={formik.handleBlur}
                                    value={formik.values.email}
                                    className={`block w-full rounded-lg border px-3 py-2 pr-10 text-sm shadow-sm transition-all placeholder-light-600 focus:outline-none ${formik.touched.email && formik.errors.email
                                        ? 'border-danger-300 bg-danger-50/50 focus:border-danger-500 focus:ring-1 focus:ring-danger-500'
                                        : 'border-light-300 bg-white/25 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                                        }`}
                                />
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                    <FiMail className="h-5 w-5 text-light-400" />
                                </div>
                            </div>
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
                                    جاري إرسال الرابط...
                                </motion.span>
                            ) : (
                                'إرسال رابط التعيين'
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
                </>
            )}
        </motion.form>
    )
}