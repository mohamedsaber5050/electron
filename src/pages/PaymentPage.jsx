import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaLock, FaCreditCard, FaSpinner } from 'react-icons/fa';
import { motion } from 'framer-motion';

const PaymentPage = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const checkoutId = queryParams.get('checkoutId');
    const paymentMethod = queryParams.get('paymentMethod');

    const [brands, setBrands] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Store payment method in session storage
    useEffect(() => {
        if (paymentMethod) {
            sessionStorage.setItem('paymentMethod', paymentMethod);
        }
    }, [paymentMethod]);

    useEffect(() => {
        if (!checkoutId || !paymentMethod) return;

        // Set brands based on payment method
        let selectedBrands = '';
        switch (paymentMethod) {
            case 'mada':
                selectedBrands = 'MADA';
                break;
            case 'visa':
                selectedBrands = 'VISA';
                break;
            case 'master':
                selectedBrands = 'MASTER';
                break;
            default:
                selectedBrands = 'VISA MASTER MADA';
        }

        setBrands(selectedBrands);
        setIsLoading(false);
    }, [checkoutId, paymentMethod]);

    useEffect(() => {
        if (!checkoutId || !brands || isLoading) return;

        const script = document.createElement('script');
        script.src = `https://eu-test.oppwa.com/v1/paymentWidgets.js?checkoutId=${checkoutId}`;
        script.async = true;
        document.body.appendChild(script);

        const currentDomain = window.location.origin;

        const wpwlScript = document.createElement('script');
        wpwlScript.innerHTML = `
            var wpwlOptions = { 
                paymentTarget: "_top",
                shopperResultUrl: "${currentDomain}/payment-status?paymentMethod=${paymentMethod}",
                style: "plain",  // Changed to plain style
                locale: "ar",
                onReady: function() {
                    // Add custom styling
                    document.querySelector('.wpwl-label-cardNumber').textContent = 'رقم البطاقة';
                    document.querySelector('.wpwl-label-cardHolder').textContent = 'اسم حامل البطاقة';
                    document.querySelector('.wpwl-label-cardCvv').textContent = 'CVV';
                    document.querySelector('.wpwl-label-cardExpiry').textContent = 'انتهاء الصلاحية';
                    
                    // Style adjustments
                    const form = document.querySelector('.wpwl-form');
                    if (form) {
                        form.style.border = 'none';
                        form.style.boxShadow = 'none';
                        form.style.padding = '0';
                    }
                    
                    // Add payment method as hidden input
                    const input = document.createElement('input');
                    input.type = 'hidden';
                    input.name = 'paymentMethod';
                    input.value = '${paymentMethod}';
                    form.appendChild(input);
                }
            };
        `;
        document.body.appendChild(wpwlScript);

        return () => {
            document.body.removeChild(script);
            document.body.removeChild(wpwlScript);
        };
    }, [checkoutId, paymentMethod, brands, isLoading]);

    const getPaymentMethodName = () => {
        switch (paymentMethod) {
            case 'mada': return 'مدى';
            case 'visa': return 'فيزا';
            case 'master': return 'ماستركارد';
            default: return 'بطاقتك';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100 py-12 px-4 sm:px-6">
            <div className="max-w-lg mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="bg-white rounded-2xl shadow-xl overflow-hidden"
                >
                    {/* Payment Header */}
                    <div className="bg-gradient-to-r from-primary-600 to-indigo-700 p-6 text-white">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold">اكمل عملية الدفع</h1>
                                <p className="text-primary-50 mt-1">خطوة واحدة تفصلك عن إتمام طلبك</p>
                            </div>
                            <div className="bg-white/20 p-3 rounded-full">
                                <FaCreditCard className="text-2xl" />
                            </div>
                        </div>

                        <div className="mt-4 flex items-center bg-white/10 p-3 rounded-lg">
                            <FaLock className="me-2 text-primary-100" />
                            <span className="text-sm text-primary-50">اتصال آمن • مدفوعات مشفرة</span>
                        </div>
                    </div>

                    {/* Payment Body */}
                    <div className="p-6">
                        <div className="flex items-center mb-6">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                            <div className="ms-4">
                                <h2 className="font-bold text-gray-800">الدفع باستخدام {getPaymentMethodName()}</h2>
                                <p className="text-gray-500 text-sm">المبلغ: ٠٠٠ EGP • الطلب: #{checkoutId?.slice(0, 8)}</p>
                            </div>
                        </div>

                        {/* Payment Form Area */}
                        <div className="mb-6">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-10">
                                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500 mb-4"></div>
                                    <p className="text-gray-600">جاري تحضير نموذج الدفع...</p>
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                >
                                    <div className="mt-8">
                                        <form
                                            action={`${window.location.origin}/payment-status`}
                                            className="paymentWidgets"
                                            data-brands={brands}
                                        ></form>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Support Info */}
                <div className="mt-6 text-center text-gray-600">
                    <p>تحتاج مساعدة؟ <Link to="/contact" className="text-primary-600 hover:underline">اتصل بنا</Link></p>
                    <p className="text-sm mt-2">© {new Date().getFullYear()} Electron. جميع الحقوق محفوظة</p>
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;