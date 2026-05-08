import React from 'react'
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createCouponAsync } from '../store/slices/couponSlice';
import { FiLoader } from 'react-icons/fi';

// Add Coupon Modal Component
const AddCouponModal = ({ token, onClose, onSuccess }) => {
    const dispatch = useDispatch();
    const [formData, setFormData] = useState({
        code: '',
        discountType: 0,
        discountValue: 10,
        validFrom: new Date().toISOString().split('T')[0],
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        maxUsage: 100,
        isActive: true
    });
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            await dispatch(createCouponAsync({
                token,
                body: {
                    ...formData,
                    discountValue: parseFloat(formData.discountValue),
                    maxUsage: parseInt(formData.maxUsage)
                }
            }));
            onSuccess();
        } catch (err) {
            setError(err.message || 'Failed to create coupon');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-xl h-[80vh] overflow-y-auto">
                <div className="p-6 border-b border-light-200">
                    <h2 className="text-xl font-bold text-light-900">إضافة كوبون جديد</h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    {error && (
                        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-light-700 mb-1">كود الكوبون</label>
                            <input
                                type="text"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-light-700 mb-1">نوع الخصم</label>
                            <select
                                name="discountType"
                                value={formData.discountType}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            >
                                <option value="0">نسبة مئوية (%)</option>
                                <option value="1">قيمة ثابتة</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-light-700 mb-1">
                                {formData.discountType == 0 ? 'نسبة الخصم (%)' : 'قيمة الخصم'}
                            </label>
                            <input
                                type="number"
                                name="discountValue"
                                value={formData.discountValue}
                                onChange={handleChange}
                                min="1"
                                max={formData.discountType == 0 ? "100" : "1000"}
                                className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-light-700 mb-1">يبدأ من</label>
                                <input
                                    type="date"
                                    name="validFrom"
                                    value={formData.validFrom}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-light-700 mb-1">ينتهي في</label>
                                <input
                                    type="date"
                                    name="validTo"
                                    value={formData.validTo}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-light-700 mb-1">الحد الأقصى للاستخدامات</label>
                            <input
                                type="number"
                                name="maxUsage"
                                value={formData.maxUsage}
                                onChange={handleChange}
                                min="1"
                                className="w-full px-4 py-2 border border-light-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                            <p className="mt-1 text-xs text-light-500">اتركه فارغًا لاستخدام غير محدود</p>
                        </div>

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleChange}
                                className="h-4 w-4 text-primary-600 border-light-300 rounded focus:ring-primary-500"
                            />
                            <label className="ms-2 block text-sm text-light-700">الكوبون نشط</label>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                            disabled={isLoading}
                        >
                            إلغاء
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <FiLoader className="animate-spin" />
                                    جاري الإضافة...
                                </span>
                            ) : "إضافة كوبون"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCouponModal