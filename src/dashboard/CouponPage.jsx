import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import {
    FaCalendarAlt,
    FaPercent,
    FaDollarSign,
    FaUsers,
    FaCheckCircle,
    FaTimesCircle,
    FaChartBar,
    FaArrowRight,
    FaUserAlt,
    FaIdCard,
    FaArrowLeft
} from 'react-icons/fa';
import { getCouponAsync } from '../store/slices/couponSlice';

const CouponPage = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const couponState = useSelector(state => state.coupon);
    const coupon = couponState.adminCouponDetails;

    useEffect(() => {
        dispatch(getCouponAsync({ token, id }));
    }, [dispatch, token, id]);

    if (!coupon) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    // Format date for display in Arabic
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ar-EG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Calculate usage percentage
    const usagePercentage = Math.min(100, (coupon.usageCount / coupon.maxUsage) * 100);

    return (
        <div className="min-h-screen">
            <div className="">
                <div className="mb-6">
                    <Link
                        to="/dashboard/coupons"
                        className="inline-flex items-center text-primary-600 hover:text-primary-800"
                    >
                        العودة إلى الكوبونات
                        <FaArrowLeft className="ms-2" />
                    </Link>
                </div>

                {/* Coupon Header */}
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="p-6 bg-gradient-to-r from-primary-600 to-indigo-700 text-white">
                        <h1 className="text-3xl font-bold mb-2 text-center">{coupon.code}</h1>
                        <div className="flex justify-center">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${coupon.isActive
                                ? 'bg-success-100 text-success-800'
                                : 'bg-danger-100 text-danger-800'
                                }`}>
                                {coupon.isActive ? 'نشط' : 'غير نشط'}
                            </span>
                        </div>
                    </div>

                    {/* Coupon Details */}
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            {/* Discount Info */}
                            <div className="bg-primary-50 rounded-xl p-5">
                                <div className="flex items-center mb-4">
                                    <h2 className="text-xl font-bold text-gray-800 ml-3">معلومات الخصم</h2>
                                    {coupon.discountType === 0 ? (
                                        <FaPercent className="text-primary-600 text-2xl" />
                                    ) : (
                                        <FaDollarSign className="text-primary-600 text-2xl" />
                                    )}
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="text-start">
                                        <p className="text-gray-600">قيمة الخصم</p>
                                        <p className="text-2xl font-bold text-primary-600">
                                            {coupon.discountType === 0
                                                ? `${coupon.discountValue}%`
                                                : `${coupon.discountValue.toFixed(2)} EGP`}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600">نوع الخصم</p>
                                        <p className="font-semibold">
                                            {coupon.discountType === 0 ? 'نسبة مئوية' : 'قيمة ثابتة'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Validity Period */}
                            <div className="bg-indigo-50 rounded-xl p-5">
                                <div className="flex items-center mb-4">
                                    <h2 className="text-xl font-bold text-gray-800 ml-3">فترة الصلاحية</h2>
                                    <FaCalendarAlt className="text-indigo-600 text-2xl" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-start">
                                        <p className="text-gray-600">يبدأ من</p>
                                        <p className="font-semibold">{formatDate(coupon.validFrom)}</p>
                                    </div>
                                    <div className="text-start">
                                        <p className="text-gray-600">ينتهي في</p>
                                        <p className="font-semibold">{formatDate(coupon.validTo)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Usage Statistics */}
                        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
                            <div className="flex items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-800 ml-3">إحصائيات الاستخدام</h2>
                                <FaChartBar className="text-primary-600 text-2xl" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                <div className="text-center p-4 bg-gray-50 rounded-lg">
                                    <p className="text-gray-600">عدد مرات الاستخدام</p>
                                    <p className="text-3xl font-bold text-primary-600">{coupon.usageCount}</p>
                                </div>
                                <div className="text-center p-4 bg-gray-50 rounded-lg">
                                    <p className="text-gray-600">الحد الأقصى للاستخدام</p>
                                    <p className="text-3xl font-bold text-primary-600">
                                        {coupon.maxUsage || 'غير محدود'}
                                    </p>
                                </div>
                                <div className="text-center p-4 bg-gray-50 rounded-lg">
                                    <p className="text-gray-600">الاستخدامات المتبقية</p>
                                    <p className="text-3xl font-bold text-primary-600">
                                        {coupon.maxUsage ? coupon.maxUsage - coupon.usageCount : 'غير محدود'}
                                    </p>
                                </div>
                            </div>

                            <div className="mb-4">
                                <div className="flex justify-between text-sm text-gray-600 mb-1">
                                    <span>{usagePercentage.toFixed(1)}%</span>
                                    <span>تقدم الاستخدام</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-primary-600 h-3 rounded-full"
                                        style={{ width: `${usagePercentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        {/* Users Who Used This Coupon */}
                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <div className="flex items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-800 ml-3">المستخدمين الذين استخدموا هذا الكوبون</h2>
                                <FaUsers className="text-success-600 text-2xl" />
                            </div>

                            {coupon.usedByUsers.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-max">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="py-3 px-4 text-start text-gray-600 font-medium">المستخدم</th>
                                                <th className="py-3 px-4 text-start text-gray-600 font-medium">البريد الإلكتروني</th>
                                                <th className="py-3 px-4 text-start text-gray-600 font-medium">تاريخ الاستخدام</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {coupon.usedByUsers.map((user, index) => (
                                                <tr
                                                    key={user.userId}
                                                    className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                                                >
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center justify-start">
                                                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10 flex items-center justify-center">
                                                                <FaUserAlt className="text-gray-500" />
                                                            </div>
                                                            <div className="ms-3 text-start">
                                                                <p className="font-medium text-gray-800">{user.userName}</p>
                                                                <div className="flex items-center text-sm text-gray-600 mt-1">
                                                                    <FaIdCard className="ml-1" />
                                                                    <span>{user.email}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-600 text-start">{user.email}</td>
                                                    <td className="py-3 px-4 text-gray-600 text-start">{formatDate(user.usedAt)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <div className="bg-gray-100 p-6 rounded-xl inline-block">
                                        <FaTimesCircle className="text-gray-400 text-4xl mx-auto mb-4" />
                                        <p className="text-gray-600">لم يستخدم أي مستخدمين هذا الكوبون حتى الآن</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Coupon ID Footer */}
                <div className="mt-6 text-center text-gray-500 text-sm">
                    معرف الكوبون: {coupon.id}
                </div>
            </div>
        </div>
    );
};

export default CouponPage;