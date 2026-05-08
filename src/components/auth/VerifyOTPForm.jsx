import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { containerVariants, itemVariants } from './../../services/variants'
import { useDispatch } from 'react-redux'
import { verifyOTPAsync } from '../../store/slices/authSlice'

const errorVariants = {
    hidden: { opacity: 0, height: 0 },
    visible: { opacity: 1, height: 'auto' }
}

export default function VerifyOTPForm({ onSuccess, email, setEmail, onResend, setActiveTab }) {
    const [error, setError] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isResending, setIsResending] = useState(false)
    const [resendCountdown, setResendCountdown] = useState(30)
    const inputRefs = useRef([])
    const dispatch = useDispatch()

    const formik = useFormik({
        initialValues: {
            email: email || '',
            otp: Array(6).fill('')
        },
        validationSchema: Yup.object({
            otp: Yup.array()
                .of(Yup.string().matches(/^[0-9]$/, 'يجب أن يكون رقمًا'))
                .length(6, 'يجب أن يتكون رمز التحقق من 6 أرقام')
                .required('رمز التحقق مطلوب')
        }),
        onSubmit: async (values) => {
            setIsLoading(true)
            setError(null)
            try {
                const otp = values.otp.join('');

                const resultAction = await dispatch(
                    verifyOTPAsync({
                        body: {
                            email: values.email,
                            otp: otp
                        }
                    })
                );

                if (verifyOTPAsync.rejected.match(resultAction)) {
                    const payload = resultAction.payload;
                    setError(payload?.message || 'رمز تحقق غير صحيح. يرجى المحاولة مرة أخرى.');
                } else {
                    setActiveTab("resetPassword");
                    onSuccess?.(); // Move to the next step (e.g., reset password)
                }
            } catch (err) {
                console.error('Error verifying OTP:', err)
                setError('رمز تحقق غير صحيح. يرجى المحاولة مرة أخرى.')
            } finally {
                setIsLoading(false)
            }
        },
    })

    // Handle OTP input changes
    const handleChange = (e, index) => {
        const value = e.target.value
        if (value && !/^[0-9]$/.test(value)) return

        const newOtp = [...formik.values.otp]
        newOtp[index] = value
        formik.setFieldValue('otp', newOtp)

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    // Handle backspace
    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !formik.values.otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    // Handle paste
    const handlePaste = (e) => {
        e.preventDefault()
        const pasteData = e.clipboardData.getData('text').slice(0, 6)
        if (/^\d+$/.test(pasteData)) {
            const newOtp = pasteData.split('').concat(Array(6 - pasteData.length).fill(''))
            formik.setFieldValue('otp', newOtp)
            if (pasteData.length === 6) {
                inputRefs.current[5]?.focus()
            } else {
                inputRefs.current[pasteData.length]?.focus()
            }
        }
    }

    // Resend OTP handler
    const handleResend = async () => {
        setIsResending(true)
        try {
            await onResend?.()
            setResendCountdown(30)
        } catch (err) {
            console.error('Error resending OTP:', err)
            setError('فشل إعادة إرسال رمز التحقق. يرجى المحاولة مرة أخرى.')
        } finally {
            setIsResending(false)
        }
    }

    // Resend cooldown timer
    useEffect(() => {
        if (resendCountdown > 0) {
            const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000)
            return () => clearTimeout(timer)
        }
    }, [resendCountdown])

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
                <p className="text-sm text-light-600 text-center">
                    لقد أرسلنا رمز تحقق مكون من 6 أرقام إلى{' '}
                    <span className="font-medium text-light-900">{email}</span>
                </p>
            </motion.div>

            <motion.div className="space-y-2" variants={itemVariants}>
                <label htmlFor="otp" className="block text-sm text-center font-medium text-light-700">
                    رمز التحقق
                </label>
                <motion.div variants={itemVariants}>
                    <div className="flex justify-between gap-2" dir='ltr'>
                        {Array.from({ length: 6 }).map((_, index) => (
                            <motion.div
                                key={index}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <input
                                    ref={el => { inputRefs.current[index] = el }}
                                    id={`otp-${index}`}
                                    name={`otp[${index}]`}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={formik.values.otp[index]}
                                    onChange={(e) => handleChange(e, index)}
                                    onKeyDown={(e) => handleKeyDown(e, index)}
                                    onPaste={handlePaste}
                                    className={`w-full h-12 text-center rounded-lg border text-lg font-medium shadow-sm focus:outline-none focus:ring-1 ${formik.touched.otp && formik.errors.otp
                                        ? 'border-danger-300 bg-danger-50/50 focus:border-danger-500 focus:ring-danger-500'
                                        : 'border-light-300 bg-white/25 focus:border-primary-500 focus:ring-primary-500'
                                        }`}
                                />
                            </motion.div>
                        ))}
                    </div>
                    <AnimatePresence>
                        {formik.touched.otp && formik.errors.otp && (
                            <motion.p
                                className="text-xs text-danger-600"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {formik.errors.otp}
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
                            جاري التحقق...
                        </motion.span>
                    ) : (
                        'تحقق من الرمز'
                    )}
                </motion.button>
            </motion.div>

            <motion.div
                className="text-center text-sm text-light-600"
                variants={itemVariants}
            >
                لم تستلم الرمز؟{' '}
                {resendCountdown > 0 ? (
                    <span className="text-light-500">
                        إعادة الإرسال خلال {resendCountdown} ثانية
                    </span>
                ) : (
                    <motion.button
                        type="button"
                        onClick={handleResend}
                        disabled={isResending}
                        className="font-medium text-primary-600 hover:text-primary-500"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        {isResending ? 'جاري الإرسال...' : 'إعادة إرسال الرمز'}
                    </motion.button>
                )}
            </motion.div>

            <motion.div
                className="text-center text-sm text-light-600"
                variants={itemVariants}
            >
                <motion.span whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <button
                        onClick={() => setActiveTab("login")}
                        className="font-medium text-primary-600 hover:text-primary-500"
                    >
                        العودة لتسجيل الدخول
                    </button>
                </motion.span>
            </motion.div>
        </motion.form>
    )
}