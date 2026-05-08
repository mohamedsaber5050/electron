import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaPlus, FaTrash } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
    addAddressAsync,
    updateAddressAsync,
    deleteAddressAsync,
    getCurrentUserAddressesAsync,
} from '../../../store/slices/addressSlice';

// Address validation schema
const addressSchema = Yup.object().shape({
    street: Yup.string()
        .required('الشارع مطلوب')
        .min(5, 'اسم الشارع يجب أن يكون على الأقل 5 أحرف'),
    city: Yup.string()
        .required('المدينة مطلوبة')
        .min(3, 'اسم المدينة يجب أن يكون على الأقل 3 أحرف'),
    state: Yup.string()
        .required('المنطقة مطلوبة')
        .min(3, 'اسم المنطقة يجب أن يكون على الأقل 3 أحرف'),
    country: Yup.string()
        .required('البلد مطلوب'),
    postalCode: Yup.string()
        .required('الرمز البريدي مطلوب')
        .matches(/^\d{5}$/, 'الرمز البريدي يجب أن يتكون من 5 أرقام'),
});

const AddressTab = () => {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const { userAddresses, loading } = useSelector((state) => state.address);
    const [editMode, setEditMode] = useState(false);

    // Initialize Formik
    const formik = useFormik({
        initialValues: {
            addresses: userAddresses || []
        },
        validationSchema: Yup.object({
            addresses: Yup.array().of(addressSchema)
        }),
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                const promises = values.addresses.map(address => {
                    if (address.id) {
                        return dispatch(updateAddressAsync({
                            token,
                            body: address
                        })).unwrap();
                    } else {
                        return dispatch(addAddressAsync({
                            token,
                            body: address
                        })).unwrap();
                    }
                });

                await Promise.all(promises);
                // Refresh addresses after update
                dispatch(getCurrentUserAddressesAsync({ token }));
                toast.success("تم تحديث العناوين بنجاح");
                setEditMode(false);
            } catch (error) {
                toast.error(error.message || "حدث خطأ أثناء الحفظ");
            }
        }
    });

    // Fetch addresses on mount and when token changes
    useEffect(() => {
        if (token) {
            dispatch(getCurrentUserAddressesAsync({ token }));
        }
    }, [dispatch, token]);

    // Sync Formik state with Redux state
    useEffect(() => {
        if (userAddresses && !editMode) {
            formik.setValues({ addresses: userAddresses });
        }
    }, [userAddresses, editMode]);

    // Add new address
    const addNewAddress = () => {
        const newAddress = {
            street: '',
            city: '',
            state: '',
            country: '',
            postalCode: '',
            isPrimary: formik.values.addresses.length === 0
        };

        formik.setFieldValue('addresses', [
            ...formik.values.addresses,
            newAddress
        ]);
    };

    // Remove address
    const removeAddress = async (index) => {
        const address = formik.values.addresses[index];

        if (address.id) {
            try {
                await dispatch(deleteAddressAsync({ token, id: address.id })).unwrap();
                toast.success("تم حذف العنوان بنجاح");

                // Refresh addresses after deletion
                dispatch(getCurrentUserAddressesAsync({ token }));
            } catch {
                toast.error("حدث خطأ أثناء الحذف");
            }
        } else {
            // Remove new address that hasn't been saved
            const newAddresses = [...formik.values.addresses];
            newAddresses.splice(index, 1);
            formik.setFieldValue('addresses', newAddresses);
        }
    };

    // Set primary address
    const handleSetPrimaryAddress = (index) => {
        const newAddresses = formik.values.addresses.map((address, i) => ({
            ...address,
            isPrimary: i === index
        }));

        formik.setFieldValue('addresses', newAddresses);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-sm p-6"
        >
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">العناوين</h2>
                {editMode ? (
                    <div className="flex gap-2">
                        <button
                            onClick={() => setEditMode(false)}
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
                        تعديل العناوين
                    </button>
                )}
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">العناوين المسجلة</h3>
                    {editMode && (
                        <button
                            onClick={addNewAddress}
                            className="flex items-center text-primary-600 text-sm px-3 py-1.5 rounded-md bg-primary-50 hover:bg-primary-100 transition-colors"
                        >
                            <FaPlus className="me-1 text-xs" />
                            إضافة عنوان
                        </button>
                    )}
                </div>

                {editMode ? (
                    <div className="space-y-5">
                        {formik.values.addresses.map((address, index) => (
                            <div
                                key={index}
                                className={`border rounded-lg p-4 ${address.isPrimary
                                    ? 'border-primary-300 bg-primary-25'
                                    : 'border-light-200'
                                    }`}
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-light-700 mb-1">
                                            الشارع
                                        </label>
                                        <input
                                            name={`addresses.${index}.street`}
                                            type="text"
                                            value={address.street}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`w-full px-3 py-2 border rounded-lg ${formik.touched.addresses?.[index]?.street &&
                                                formik.errors.addresses?.[index]?.street
                                                ? 'border-red-500 bg-red-50'
                                                : 'border-light-300'
                                                } bg-white focus:border-primary-400 focus:ring-1 focus:ring-primary-200`}
                                            placeholder="اسم الشارع"
                                        />
                                        {formik.touched.addresses?.[index]?.street &&
                                            formik.errors.addresses?.[index]?.street && (
                                                <div className="text-red-500 text-xs mt-1">
                                                    {formik.errors.addresses[index].street}
                                                </div>
                                            )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-light-700 mb-1">
                                            المدينة
                                        </label>
                                        <input
                                            name={`addresses.${index}.city`}
                                            type="text"
                                            value={address.city}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`w-full px-3 py-2 border rounded-lg ${formik.touched.addresses?.[index]?.city &&
                                                formik.errors.addresses?.[index]?.city
                                                ? 'border-red-500 bg-red-50'
                                                : 'border-light-300'
                                                } bg-white focus:border-primary-400 focus:ring-1 focus:ring-primary-200`}
                                            placeholder="اسم المدينة"
                                        />
                                        {formik.touched.addresses?.[index]?.city &&
                                            formik.errors.addresses?.[index]?.city && (
                                                <div className="text-red-500 text-xs mt-1">
                                                    {formik.errors.addresses[index].city}
                                                </div>
                                            )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-light-700 mb-1">
                                            المنطقة
                                        </label>
                                        <input
                                            name={`addresses.${index}.state`}
                                            type="text"
                                            value={address.state}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`w-full px-3 py-2 border rounded-lg ${formik.touched.addresses?.[index]?.state &&
                                                formik.errors.addresses?.[index]?.state
                                                ? 'border-red-500 bg-red-50'
                                                : 'border-light-300'
                                                } bg-white focus:border-primary-400 focus:ring-1 focus:ring-primary-200`}
                                            placeholder="المنطقة"
                                        />
                                        {formik.touched.addresses?.[index]?.state &&
                                            formik.errors.addresses?.[index]?.state && (
                                                <div className="text-red-500 text-xs mt-1">
                                                    {formik.errors.addresses[index].state}
                                                </div>
                                            )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-light-700 mb-1">
                                            البلد
                                        </label>
                                        <input
                                            name={`addresses.${index}.country`}
                                            type="text"
                                            value={address.country}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`w-full px-3 py-2 border rounded-lg ${formik.touched.addresses?.[index]?.country &&
                                                formik.errors.addresses?.[index]?.country
                                                ? 'border-red-500 bg-red-50'
                                                : 'border-light-300'
                                                } bg-white focus:border-primary-400 focus:ring-1 focus:ring-primary-200`}
                                            placeholder="اسم البلد"
                                        />
                                        {formik.touched.addresses?.[index]?.country &&
                                            formik.errors.addresses?.[index]?.country && (
                                                <div className="text-red-500 text-xs mt-1">
                                                    {formik.errors.addresses[index].country}
                                                </div>
                                            )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-light-700 mb-1">
                                            الرمز البريدي
                                        </label>
                                        <input
                                            name={`addresses.${index}.postalCode`}
                                            type="text"
                                            value={address.postalCode}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            className={`w-full px-3 py-2 border rounded-lg ${formik.touched.addresses?.[index]?.postalCode &&
                                                formik.errors.addresses?.[index]?.postalCode
                                                ? 'border-red-500 bg-red-50'
                                                : 'border-light-300'
                                                } bg-white focus:border-primary-400 focus:ring-1 focus:ring-primary-200`}
                                            placeholder="الرمز البريدي"
                                        />
                                        {formik.touched.addresses?.[index]?.postalCode &&
                                            formik.errors.addresses?.[index]?.postalCode && (
                                                <div className="text-red-500 text-xs mt-1">
                                                    {formik.errors.addresses[index].postalCode}
                                                </div>
                                            )}
                                    </div>
                                </div>

                                <div className="flex justify-between items-center border-t border-light-100 pt-3">
                                    <button
                                        onClick={() => removeAddress(index)}
                                        className="flex items-center text-light-600 hover:text-danger-600 text-sm"
                                    >
                                        <FaTrash className="ml-1" size={12} />
                                        حذف العنوان
                                    </button>

                                    <button
                                        onClick={() => handleSetPrimaryAddress(index)}
                                        className={`flex items-center text-sm px-3 py-1.5 rounded-md ${address.isPrimary
                                            ? 'bg-primary-100 text-primary-700'
                                            : 'text-light-600 hover:bg-light-100'
                                            }`}
                                    >
                                        {address.isPrimary ? (
                                            <span>العنوان الحالي</span>
                                        ) : (
                                            <span>تعيين كعنوان أساسي</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {userAddresses?.map((address, index) => (
                            <div
                                key={index}
                                className={`border rounded-lg p-4 ${address.isPrimary
                                    ? 'border-primary-300 bg-primary-25'
                                    : 'border-light-200'
                                    }`}
                            >
                                <div className="flex items-start">
                                    <FaMapMarkerAlt className="mt-0.5 me-2 text-light-500 flex-shrink-0" />
                                    <div>
                                        <p className="font-medium">{address.street}</p>
                                        <p className="text-light-600">
                                            {address.city}{address.state && `, ${address.state}`}
                                        </p>
                                        <p className="text-light-600">
                                            {address.postalCode && `${address.postalCode}, `}{address.country}
                                        </p>
                                        {address.isPrimary && (
                                            <span className="inline-block mt-2 px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700">
                                                العنوان الحالي
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default AddressTab;