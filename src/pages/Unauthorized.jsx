// src/pages/Unauthorized.jsx
import { Link } from 'react-router-dom';
import { FaHome, FaLock } from 'react-icons/fa';

const Unauthorized = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 text-center">
                <div>
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                        <FaLock className="h-6 w-6 text-red-600" />
                    </div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        غير مصرح بالوصول
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        عذرًا، ليس لديك الصلاحيات اللازمة للوصول إلى هذه الصفحة.
                    </p>
                </div>
                <div className="mt-5">
                    <Link
                        to="/"
                        className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                        <FaHome className="ml-2" />
                        العودة إلى الصفحة الرئيسية
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Unauthorized;