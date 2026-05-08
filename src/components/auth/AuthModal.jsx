'use client'

import { useState, useEffect, useRef } from 'react'
import { FaTimes, FaUser } from 'react-icons/fa'
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import ForgotPasswordForm from './ForgetPasswordForm'
import VerifyOTPForm from './VerifyOTPForm'
import ResetPasswordForm from './ResetPasswordForm'
import { createPortal } from 'react-dom'; // إضافة هذه الوظيفة

export default function AuthModal() {
    const [isOpen, setIsOpen] = useState(false)
    const [activeTab, setActiveTab] = useState(() => {
        return sessionStorage.getItem('authModalActiveTab') || 'login';
    });
    const [email, setEmail] = useState(() => {
        return sessionStorage.getItem('authModalEmail') || '';
    });
    const [isMounted, setIsMounted] = useState(false); // حالة جديدة لفحص التحميل

    const contentRef = useRef(null)
    const height = useMotionValue(0)
    const resizeObserverRef = useRef(null)

    // حفظ الحالة في sessionStorage
    useEffect(() => {
        if (activeTab) {
            sessionStorage.setItem('authModalActiveTab', activeTab);
        }
    }, [activeTab]);

    useEffect(() => {
        if (email) {
            sessionStorage.setItem('authModalEmail', email);
        }
    }, [email]);

    // إدارة scroll الصفحة
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = 'auto'
        }
        return () => {
            document.body.style.overflow = 'auto'
        }
    }, [isOpen])

    // إدارة ارتفاع المحتوى
    useEffect(() => {
        if (!contentRef.current || !isOpen) return

        const updateHeight = () => {
            if (contentRef.current) {
                const contentHeight = contentRef.current.scrollHeight
                const newHeight = Math.min(window.innerHeight - 80, contentHeight + 60)
                animate(height, newHeight, {
                    type: 'spring',
                    stiffness: 300,
                    damping: 30
                })
            }
        }

        updateHeight()

        resizeObserverRef.current = new ResizeObserver(updateHeight)
        resizeObserverRef.current.observe(contentRef.current)

        return () => {
            if (resizeObserverRef.current) {
                resizeObserverRef.current.disconnect()
            }
        }
    }, [activeTab, isOpen, height])

    // إغلاق المودال ومسح التخزين
    const handleClose = () => {
        setIsOpen(false);
        sessionStorage.removeItem('authModalActiveTab');
        sessionStorage.removeItem('authModalEmail');
    };

    // تأكد من تحميل الصفحة قبل عرض المودال
    useEffect(() => {
        setIsMounted(true);
        return () => setIsMounted(false);
    }, []);

    // زر فتح المودال في الـ Navbar
    const authButton = (
        <button
            onClick={() => setIsOpen(true)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-600 hover:bg-primary-200 transition-colors"
            aria-label="Profile menu"
        >
            <FaUser />
        </button>
    );

    // المحتوى الرئيسي للمودال
    const modalContent = isMounted ? createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={handleClose}
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 20, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25 }}
                        style={{ height }}
                        className="relative z-10 w-full max-w-xl bg-white/80 backdrop-blur-lg border border-white/20 rounded-lg shadow-xl overflow-y-auto hiddenScrollbar"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-white/10 -z-10" />

                        {/* Close Button */}
                        <button
                            onClick={handleClose}
                            className="absolute top-2.5 end-4 p-2 rounded-full bg-white/50 hover:bg-white/70 text-light-500 backdrop-blur-sm border border-white/20 transition-colors z-[60]"
                            aria-label="Close"
                        >
                            <FaTimes />
                        </button>

                        {/* Tabs */}
                        <div className="flex border-b border-white/20">
                            <button
                                className={`flex-1 py-4 font-medium text-sm backdrop-blur-sm ${activeTab === 'login'
                                    ? 'text-primary-600 border-b-2 border-primary-600'
                                    : 'text-light-500 hover:text-light-700'
                                    }`}
                                onClick={() => setActiveTab('login')}
                            >
                                تسجيل الدخول
                            </button>
                            <button
                                className={`flex-1 py-4 font-medium text-sm backdrop-blur-sm ${activeTab === 'register'
                                    ? 'text-primary-600 border-b-2 border-primary-600'
                                    : 'text-light-500 hover:text-light-700'
                                    }`}
                                onClick={() => setActiveTab('register')}
                            >
                                إنشاء جساب
                            </button>
                        </div>

                        {/* Content */}
                        <div ref={contentRef} className="p-6">
                            {activeTab === 'login' ? (
                                <LoginForm
                                    setActiveTab={setActiveTab}
                                    setIsOpen={handleClose}
                                    setEmail={setEmail}
                                    email={email}
                                />
                            ) : activeTab === "register" ? (
                                <RegisterForm
                                    setActiveTab={setActiveTab}
                                    setIsOpen={handleClose}
                                    setEmail={setEmail}
                                    email={email}
                                />
                            ) : activeTab === "forgetPassword" ? (
                                <ForgotPasswordForm
                                    setActiveTab={setActiveTab}
                                    setEmail={setEmail}
                                    email={email}
                                />
                            ) : activeTab === "verifyOTP" ? (
                                <VerifyOTPForm
                                    setActiveTab={setActiveTab}
                                    setEmail={setEmail}
                                    email={email}
                                />
                            ) : activeTab === "resetPassword" ? (
                                <ResetPasswordForm
                                    setActiveTab={setActiveTab}
                                    setEmail={setEmail}
                                    email={email}
                                />
                            ) : null}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    ) : null;

    return (
        <>
            {authButton}
            {modalContent}
        </>
    );
}