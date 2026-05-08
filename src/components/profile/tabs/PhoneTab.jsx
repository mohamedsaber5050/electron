// src/components/profile/tabs/PhoneTab.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPhone, FaPlus, FaTrash } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
    addPhoneNumberAsync,
    updatePhoneNumberAsync,
    deletePhoneNumberAsync,
    getCurrentUserPhoneNumberAsync
} from '../../../store/slices/phoneSlice';

// Phone validation schema
const phoneSchema = Yup.object().shape({
    number: Yup.string()
        .required('رقم الهاتف مطلوب')
        .matches(
            /^(009665|9665|\+9665|05)(5|0|3|6|4|9|1|8|7)([0-9]{7})$/,
            'يجب أن يكون رقم هاتف سعودي صحيح (مثال: 05xxxxxxxx)'
        )
        .min(10, 'رقم الهاتف يجب أن يكون 10 أرقام')
        .max(10, 'رقم الهاتف يجب أن يكون 10 أرقام')
});

const PhoneTab = () => {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const { userPhoneNumbers, loading } = useSelector((state) => state.phone);
    const [editMode, setEditMode] = useState(false);

    // Initialize Formik
    const formik = useFormik({
        initialValues: {
            phoneNumbers: userPhoneNumbers || []
        },
        validationSchema: Yup.object({
            phoneNumbers: Yup.array().of(phoneSchema)
        }),
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                const promises = values.phoneNumbers.map(phone => {
                    if (phone.id) {
                        return dispatch(updatePhoneNumberAsync({
                            token,
                            body: phone
                        })).unwrap();
                    } else {
                        return dispatch(addPhoneNumberAsync({
                            token,
                            body: phone
                        })).unwrap();
                    }
                });

                await Promise.all(promises);
                // Refresh phone numbers after successful update
                dispatch(getCurrentUserPhoneNumberAsync({ token }));
                toast.success("تم تحديث الأرقام بنجاح");
                setEditMode(false);
            } catch (error) {
                toast.error(error.message || "حدث خطأ أثناء الحفظ");
            }
        }
    });

    // Fetch phone numbers on mount and when token changes
    useEffect(() => {
        if (token) {
            dispatch(getCurrentUserPhoneNumberAsync({ token }));
        }
    }, [dispatch, token]);

    // Sync Formik state with Redux state
    useEffect(() => {
        if (userPhoneNumbers && !editMode) {
            formik.setValues({ phoneNumbers: userPhoneNumbers });
        }
    }, [userPhoneNumbers, editMode]);

    const addNewPhone = () => {
        const newPhones = [
            ...formik.values.phoneNumbers,
            { number: '', isPrimary: formik.values.phoneNumbers.length === 0 }
        ];
        formik.setFieldValue('phoneNumbers', newPhones);
    };

    const removePhone = (index) => {
        const phone = formik.values.phoneNumbers[index];

        if (phone.id) {
            dispatch(deletePhoneNumberAsync({ token, id: phone.id }))
                .unwrap()
                .then(() => {
                    // Refresh phone numbers after successful deletion
                    dispatch(getCurrentUserPhoneNumberAsync({ token }));
                    toast.success("تم حذف الرقم بنجاح");
                })
                .catch(() => {
                    toast.error("حدث خطأ أثناء الحذف");
                });
        } else {
            const newPhones = formik.values.phoneNumbers.filter((_, i) => i !== index);
            formik.setFieldValue('phoneNumbers', newPhones);
        }
    };

    const handleSetPrimaryPhone = (index) => {
        const newPhones = formik.values.phoneNumbers.map((phone, i) => ({
            ...phone,
            isPrimary: i === index
        }));
        formik.setFieldValue('phoneNumbers', newPhones);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-sm p-6"
        >
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">أرقام الهاتف</h2>
                {editMode ? (
                    <div className="flex gap-2">
                        <button
                            onClick={() => {
                                formik.resetForm();
                                setEditMode(false);
                            }}
                            className="px-4 py-2 border rounded-lg bg-light-300 text-light-700"
                        >
                            إلغاء
                        </button>
                        <button
                            onClick={formik.handleSubmit}
                            disabled={loading || formik.isSubmitting}
                            className="px-4 py-2 rounded-lg text-white bg-primary-600 disabled:opacity-50"
                        >
                            {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setEditMode(true)}
                        className="px-4 py-2 rounded-lg text-white bg-primary-600"
                    >
                        تعديل الأرقام
                    </button>
                )}
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">أرقام الهاتف المسجلة</h3>
                    {editMode && (
                        <button
                            onClick={addNewPhone}
                            className="flex items-center text-primary-600 text-sm px-3 py-1.5 rounded-md bg-primary-50 hover:bg-primary-100 transition-colors"
                        >
                            <FaPlus className="me-1 text-xs" />
                            إضافة رقم
                        </button>
                    )}
                </div>

                {editMode ? (
                    <div className="space-y-4">
                        {formik.values.phoneNumbers.map((phone, index) => (
                            <div
                                key={index}
                                className={`border rounded-lg p-4 ${phone.isPrimary ? 'border-primary-300 bg-primary-25' : 'border-light-200'}`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-light-700 mb-1">
                                            رقم الهاتف
                                        </label>
                                        <input
                                            type="tel"
                                            name={`phoneNumbers.${index}.number`}
                                            value={phone.number}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`w-full px-3 py-2 border rounded-lg ${formik.touched.phoneNumbers?.[index]?.number &&
                                                formik.errors.phoneNumbers?.[index]?.number
                                                ? 'border-red-500 bg-red-50'
                                                : 'border-light-300'
                                                } bg-white focus:border-primary-400 focus:ring-1 focus:ring-primary-200`}
                                            placeholder="مثال: 0551234567"
                                        />
                                        {formik.touched.phoneNumbers?.[index]?.number &&
                                            formik.errors.phoneNumbers?.[index]?.number && (
                                                <div className="text-red-500 text-xs mt-1">
                                                    {formik.errors.phoneNumbers[index].number}
                                                </div>
                                            )}
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <button
                                            onClick={() => removePhone(index)}
                                            className="p-2 text-light-500 hover:text-danger-600 transition-colors"
                                            title="حذف"
                                        >
                                            <FaTrash size={14} />
                                        </button>

                                        <button
                                            onClick={() => handleSetPrimaryPhone(index)}
                                            className={`flex items-center text-sm px-2 py-1 rounded ${phone.isPrimary
                                                ? 'bg-primary-100 text-primary-700'
                                                : 'text-light-600 hover:bg-light-100'
                                                }`}
                                        >
                                            {phone.isPrimary ? (
                                                <span>أساسي</span>
                                            ) : (
                                                <span>تعيين كأساسي</span>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {userPhoneNumbers?.map((phone, index) => (
                            <div
                                key={index}
                                className={`border rounded-lg p-4 flex items-start ${phone.isPrimary
                                    ? 'border-primary-300 bg-primary-25'
                                    : 'border-light-200'
                                    }`}
                            >
                                <FaPhone className="mt-0.5 me-2 text-light-500" />
                                <div>
                                    <p className="font-medium">{phone.number}</p>
                                    {phone.isPrimary && (
                                        <span className="inline-block mt-1 px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700">
                                            أساسي
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default PhoneTab;