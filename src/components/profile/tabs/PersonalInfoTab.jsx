// src/components/profile/tabs/PersonalInfoTab.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaEdit, FaTimes, FaCheck } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { updateUserInfoAsync } from '../../../store/slices/authSlice';
import userAvatar from "../../../assets/avatar.png";

const PersonalInfoTab = ({ user, editMode, setEditMode }) => {
    const [formData, setFormData] = useState({ ...user });
    const dispatch = useDispatch();
    const { token, isLoading } = useSelector((state) => state.auth);

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Handle save action
    const handleSave = async () => {
        try {
            await dispatch(updateUserInfoAsync({ body: formData, token })).unwrap();
            setEditMode(false);
        } catch (err) {
            console.error('Failed to save changes:', err);
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setFormData({ ...user });
        setEditMode(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-sm p-6"
        >
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">المعلومات الشخصية</h2>
                {editMode ? (
                    <div className="flex gap-2">
                        <button
                            onClick={handleCancel}
                            className="px-3 py-2 border border-light-300 rounded-lg text-light-700 hover:bg-light-100 flex items-center gap-2"
                        >
                            <FaTimes />
                            إلغاء
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className="px-3 py-2 rounded-lg text-white bg-primary-600 hover:bg-primary-700 flex items-center gap-2 disabled:opacity-50"
                        >
                            <FaCheck />
                            {isLoading ? 'جاري الحفظ...' : 'حفظ'}
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setEditMode(true)}
                        className="px-3 py-2 rounded-lg text-white bg-primary-600 hover:bg-primary-700 flex items-center gap-2"
                    >
                        <FaEdit />
                        تعديل
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1  gap-6 mb-6">
                {/* Avatar Section */}
                <div className="flex flex-col items-center">
                    <img
                        src={user?.avatarUrl || userAvatar}
                        alt="User Avatar"
                        className="w-32 h-32 rounded-full object-cover border-4 border-light-200 shadow-sm mb-4"
                    />
                    <span className="text-lg font-medium text-light-800">
                        {user?.firstName} {user?.lastName}
                    </span>
                    <span className="text-light-600 flex items-center mt-1">
                        <FaEnvelope className="ml-1" />
                        {user?.email}
                    </span>
                </div>

                {/* Personal Info Form */}
                <div className="md:col-span-2">
                    <div className="border rounded-lg p-4 border-light-200 mb-4">
                        <h3 className="font-medium mb-4 text-light-800">البيانات الأساسية</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-light-700 mb-1">
                                    الاسم الأول
                                </label>
                                {editMode ? (
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData?.firstName || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-2 border rounded-lg border-light-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                    />
                                ) : (
                                    <div className="p-2 text-light-800 bg-light-50 rounded-lg">
                                        {user?.firstName || 'غير محدد'}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-light-700 mb-1">
                                    الاسم الأخير
                                </label>
                                {editMode ? (
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData?.lastName || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-2 border rounded-lg border-light-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                    />
                                ) : (
                                    <div className="p-2 text-light-800 bg-light-50 rounded-lg">
                                        {user?.lastName || 'غير محدد'}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-4">
                            <label className="block text-sm font-medium text-light-700 mb-1">
                                البريد الإلكتروني
                            </label>
                            <div className="p-2 text-light-800 bg-light-50 rounded-lg flex items-center">
                                <FaEnvelope className="ml-2 text-light-600" />
                                {user?.email}
                            </div>
                            <p className="text-xs text-light-500 mt-1">
                                لا يمكن تعديل البريد الإلكتروني
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default PersonalInfoTab;