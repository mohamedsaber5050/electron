import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaSearch, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';
import { motion } from 'framer-motion';

const NotFound = () => {
    return (
        <div className="h-full flex flex-col items-center justify-center p-4 font-cairo">
            <div className="max-w-4xl w-full overflow-hidden">
                <div className="">
                    {/* Content Section */}
                    <div className="p-8 md:p-12 flex flex-col justify-center">
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4, duration: 0.5 }}
                        >
                            <h1 className="text-5xl md:text-6xl font-extrabold text-center text-gray-800 mb-4">
                                404
                            </h1>

                            <h2 className="text-3xl font-bold text-center text-gray-700 mb-6">
                                عذرًا، لم نتمكن من العثور على هذه الصفحة
                            </h2>

                            <p className="text-gray-600 text-center mb-8">
                                يبدو أن الصفحة التي تبحث عنها قد تم نقلها أو حذفها أو أنها غير متاحة مؤقتًا.
                                يرجى التحقق من الرابط أو تجربة أحد الخيارات التالية:
                            </p>

                            <div className="flex flex-col gap-4 items-center">
                                <Link to="/">
                                    <motion.div
                                        className="w-fit flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white py-3 px-6 rounded-lg transition-colors font-medium shadow-md hover:shadow-lg"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <FaHome className="ml-2" />
                                        العودة إلى الصفحة الرئيسية
                                    </motion.div>
                                </Link>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            <div className=" text-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.5 }}
                >
                    <p className="text-gray-600 mb-2">
                        هل تحتاج إلى مساعدة؟ تواصل مع فريق الدعم
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/contact" className="text-primary-600 hover:text-primary-800 hover:underline">الاتصال بالدعم</Link>
                        <Link to="/contact" className="text-primary-600 hover:text-primary-800 hover:underline">الأسئلة الشائعة</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default NotFound;