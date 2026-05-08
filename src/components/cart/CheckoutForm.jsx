import { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import {
    FaArrowLeft, FaCreditCard, FaTruck, FaMapMarkerAlt,
    FaPhone, FaShippingFast, FaPlus, FaTimes
} from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import {
    getCurrentUserAddressesAsync,
    addAddressAsync
} from '../../store/slices/addressSlice';
import {
    getCurrentUserPhoneNumberAsync,
    addPhoneNumberAsync
} from '../../store/slices/phoneSlice';
import { getAllDeliveryMethodsAsync } from '../../store/slices/deliveryMethodsSlice';
import { toast } from 'react-toastify';
import madaImage from '../../assets/mada_mini.webp';
import masterCardImage from '../../assets/Mastercard-Logo.wine.svg';
import visaImage from '../../assets/Visa_Inc.-Logo.wine.svg';

const checkoutSchema = Yup.object().shape({
    addressId: Yup.string().required('العنوان مطلوب'),
    phoneNumberId: Yup.string().required('رقم الهاتف مطلوب'),
    deliveryMethodId: Yup.string().required('طريقة التوصيل مطلوبة'),
    couponId: Yup.string("رمز الخصم").optional(),
    paymentMethod: Yup.string().required('طريقة الدفع مطلوبة')
});


// Address Validation Schema
const addressSchema = Yup.object().shape({
    street: Yup.string()
        .required('اسم الشارع مطلوب')
        .min(5, 'اسم الشارع يجب أن يكون على الأقل 5 أحرف'),
    city: Yup.string()
        .required('المدينة مطلوبة')
        .min(3, 'اسم المدينة يجب أن يكون على الأقل 3 أحرف'),
    postalCode: Yup.string()
        .required('الرمز البريدي مطلوب')
        .matches(/^\d{5}$/, 'الرمز البريدي يجب أن يتكون من 5 أرقام'),
    state: Yup.string()
        .required('المنطقة مطلوبة')
        .min(3, 'اسم المنطقة يجب أن يكون على الأقل 3 أحرف'),
    country: Yup.string()
        .required('الدولة مطلوبة')
});

// Phone Validation Schema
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

const CheckoutForm = ({
    goToCart,
    handleCheckout,
}) => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const addressState = useSelector(state => state.address);
    const phoneState = useSelector(state => state.phone);
    const deliveryMethodState = useSelector(state => state.deliveryMethod);

    const [showAddressForm, setShowAddressForm] = useState(false);
    const [showPhoneForm, setShowPhoneForm] = useState(false);
    const [isAddingAddress, setIsAddingAddress] = useState(false);
    const [isAddingPhone, setIsAddingPhone] = useState(false);

    const userPhoneNumbers = phoneState?.userPhoneNumbers || [];
    const userAddresses = addressState?.userAddresses || [];
    const deliveryMethods = deliveryMethodState?.deliveryMethods || [];

    useEffect(() => {
        if (token) {
            dispatch(getCurrentUserAddressesAsync({ token }));
            dispatch(getCurrentUserPhoneNumberAsync({ token }));
            dispatch(getAllDeliveryMethodsAsync({ token }));
        }
    }, [token, dispatch]);

    const handleAddAddress = async (values) => {
        setIsAddingAddress(true);
        try {
            const newAddress = {
                street: values.street,
                city: values.city,
                country: values.country || 'السعودية',
                postalCode: values.postalCode,
                state: values.state,
                isPrimary: userAddresses.length === 0
            };

            await dispatch(addAddressAsync({
                body: newAddress,
                token
            })).unwrap();

            dispatch(getCurrentUserAddressesAsync({ token })); // Refresh addresses

            toast.success('تم إضافة العنوان بنجاح');
            setShowAddressForm(false);
        } catch (error) {
            toast.error('فشل إضافة العنوان');
        } finally {
            setIsAddingAddress(false);
        }
    };

    const handleAddPhone = async (values) => {
        setIsAddingPhone(true);
        try {
            const newPhone = {
                number: values.number,
                isPrimary: userPhoneNumbers.length === 0
            };

            await dispatch(addPhoneNumberAsync({
                body: newPhone,
                token
            })).unwrap();

            dispatch(getCurrentUserPhoneNumberAsync({ token })); // Refresh phone numbers

            toast.success('تم إضافة رقم الهاتف بنجاح');
            setShowPhoneForm(false);
        } catch (error) {
            toast.error('فشل إضافة رقم الهاتف');
        } finally {
            setIsAddingPhone(false);
        }
    };

    return (
        <div className="bg-white rounded-lg border border-light-200 p-6 shadow-sm relative">
            {/* Address Creation Modal */}
            {showAddressForm && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-md mx-auto p-6 relative">
                        <button
                            onClick={() => setShowAddressForm(false)}
                            className="absolute top-4 left-4 text-light-500 hover:text-light-700 text-xl"
                        >
                            <FaTimes />
                        </button>

                        <h3 className="text-xl font-bold mb-4">إضافة عنوان جديد</h3>
                        <Formik
                            initialValues={{ street: '', city: '', postalCode: '', state: '', country: 'السعودية' }}
                            validationSchema={addressSchema}
                            onSubmit={handleAddAddress}
                        >
                            {({ errors, touched, handleSubmit }) => (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-light-700 mb-2">الشارع</label>
                                        <Field
                                            name="street"
                                            type="text"
                                            placeholder="اسم الشارع"
                                            className={`w-full p-2 border rounded ${touched.street && errors.street ? 'border-danger-500' : 'border-light-300'
                                                }`}
                                        />
                                        <ErrorMessage name="street" component="div" className="text-danger-500 text-sm mt-1" />
                                    </div>

                                    <div>
                                        <label className="block text-light-700 mb-2">الرمز البريدي</label>
                                        <Field
                                            name="postalCode"
                                            type="text"
                                            placeholder="الرمز البريدي"
                                            className={`w-full p-2 border rounded ${touched.postalCode && errors.postalCode ? 'border-danger-500' : 'border-light-300'
                                                }`}
                                        />
                                        <ErrorMessage name="postalCode" component="div" className="text-danger-500 text-sm mt-1" />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-light-700 mb-2">المدينة</label>
                                            <Field
                                                name="city"
                                                type="text"
                                                placeholder="المدينة"
                                                className={`w-full p-2 border rounded ${touched.city && errors.city ? 'border-danger-500' : 'border-light-300'
                                                    }`}
                                            />
                                            <ErrorMessage name="city" component="div" className="text-danger-500 text-sm mt-1" />
                                        </div>

                                        <div>
                                            <label className="block text-light-700 mb-2">المنطقة</label>
                                            <Field
                                                name="state"
                                                type="text"
                                                placeholder="المنطقة"
                                                className={`w-full p-2 border rounded ${touched.state && errors.state ? 'border-danger-500' : 'border-light-300'
                                                    }`}
                                            />
                                            <ErrorMessage name="state" component="div" className="text-danger-500 text-sm mt-1" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-light-700 mb-2">الدولة</label>
                                        <Field
                                            name="country"
                                            type="text"
                                            placeholder="الدولة"
                                            className={`w-full p-2 border rounded ${touched.country && errors.country ? 'border-danger-500' : 'border-light-300'
                                                }`}
                                        />
                                        <ErrorMessage name="country" component="div" className="text-danger-500 text-sm mt-1" />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isAddingAddress}
                                        className="w-full bg-primary-600 text-white py-2 px-4 rounded"
                                    >
                                        {isAddingAddress ? 'جاري الإضافة...' : 'حفظ العنوان'}
                                    </button>
                                </form>
                            )}
                        </Formik>
                    </div>
                </div>
            )}

            {/* Phone Creation Modal */}
            {showPhoneForm && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-md mx-auto p-6 relative">
                        <button
                            onClick={() => setShowPhoneForm(false)}
                            className="absolute top-4 left-4 text-light-500 hover:text-light-700 text-xl"
                        >
                            <FaTimes />
                        </button>

                        <h3 className="text-xl font-bold mb-4">إضافة رقم هاتف جديد</h3>
                        <Formik
                            initialValues={{ number: '' }}
                            validationSchema={phoneSchema}
                            onSubmit={handleAddPhone}
                        >
                            {({ errors, touched, handleSubmit }) => (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-light-700 mb-2">رقم الهاتف</label>
                                        <Field
                                            name="number"
                                            type="tel"
                                            placeholder="05xxxxxxxx"
                                            className={`w-full p-2 border rounded ${touched.number && errors.number ? 'border-danger-500' : 'border-light-300'
                                                }`}
                                        />
                                        <ErrorMessage name="number" component="div" className="text-danger-500 text-sm mt-1" />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isAddingPhone}
                                        className="w-full bg-primary-600 text-white py-2 px-4 rounded"
                                    >
                                        {isAddingPhone ? 'جاري الإضافة...' : 'حفظ الرقم'}
                                    </button>
                                </form>
                            )}
                        </Formik>
                    </div>
                </div>
            )}

            <button
                onClick={goToCart}
                className="flex items-center text-primary-600 hover:text-primary-800 mb-6"
            >
                <FaArrowLeft className="ml-2" />
                العودة إلى السلة
            </button>

            <h2 className="text-xl font-bold text-light-900 mb-6">تفاصيل الطلب</h2>

            <Formik
                initialValues={{
                    addressId: '',
                    phoneNumberId: '',
                    deliveryMethodId: '',
                    paymentMethod: '',
                    couponId: ''
                }}
                validationSchema={checkoutSchema}
                onSubmit={handleCheckout}
            >
                {({ isSubmitting, values }) => (
                    <Form>
                        {/* Address Selection */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-3">
                                <label className="flex items-center text-light-700 font-medium">
                                    <FaMapMarkerAlt className="ml-2 text-light-500" />
                                    عنوان التوصيل
                                </label>

                                {/* {userAddresses.length === 0 && ( */}
                                <button
                                    type="button"
                                    onClick={() => setShowAddressForm(true)}
                                    className="text-sm text-primary-600 hover:text-primary-800 flex items-center"
                                >
                                    <FaPlus className="ml-1" />
                                    إضافة عنوان
                                </button>
                                {/* )} */}
                            </div>

                            {userAddresses.length > 0 ? (
                                <>
                                    <Field
                                        as="select"
                                        name="addressId"
                                        className="w-full p-3 border border-light-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                    >
                                        <option value="">اختر عنوان التوصيل</option>
                                        {userAddresses.map(address => (
                                            <option key={address.id} value={address.id}>
                                                {address.street}, {address.city}, {address.state}
                                            </option>
                                        ))}
                                    </Field>
                                    <ErrorMessage
                                        name="addressId"
                                        component="div"
                                        className="text-danger-500 text-sm mt-1"
                                    />
                                </>
                            ) : (
                                <div className="text-center py-4 border border-dashed border-light-300 rounded-lg">
                                    <p className="text-light-600 mb-3">ليس لديك عناوين مسجلة</p>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddressForm(true)}
                                        className="text-primary-600 hover:text-primary-800 flex items-center justify-center"
                                    >
                                        <FaPlus className="ml-1" />
                                        إضافة عنوان جديد
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Phone Number Selection */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-3">
                                <label className="flex items-center text-light-700 font-medium">
                                    <FaPhone className="ml-2 text-light-500" />
                                    رقم الهاتف
                                </label>

                                {/* {userPhoneNumbers.length === 0 && ( */}
                                <button
                                    type="button"
                                    onClick={() => setShowPhoneForm(true)}
                                    className="text-sm text-primary-600 hover:text-primary-800 flex items-center"
                                >
                                    <FaPlus className="ml-1" />
                                    إضافة رقم
                                </button>
                                {/* )} */}
                            </div>

                            {userPhoneNumbers.length > 0 ? (
                                <>
                                    <Field
                                        as="select"
                                        name="phoneNumberId"
                                        className="w-full p-3 border border-light-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                    >
                                        <option value="">اختر رقم الهاتف</option>
                                        {userPhoneNumbers.map(phone => (
                                            <option key={phone.id} value={phone.id}>
                                                {phone.number}
                                            </option>
                                        ))}
                                    </Field>
                                    <ErrorMessage
                                        name="phoneNumberId"
                                        component="div"
                                        className="text-danger-500 text-sm mt-1"
                                    />
                                </>
                            ) : (
                                <div className="text-center py-4 border border-dashed border-light-300 rounded-lg">
                                    <p className="text-light-600 mb-3">ليس لديك أرقام مسجلة</p>
                                    <button
                                        type="button"
                                        onClick={() => setShowPhoneForm(true)}
                                        className="text-primary-600 hover:text-primary-800 flex items-center justify-center"
                                    >
                                        <FaPlus className="ml-1" />
                                        إضافة رقم جديد
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Delivery Method Selection */}
                        <div className="mb-6">
                            <label className="flex items-center text-light-700 font-medium mb-3">
                                <FaShippingFast className="ml-2 text-light-500" />
                                طريقة التوصيل
                            </label>
                            <Field
                                as="select"
                                name="deliveryMethodId"
                                className="w-full p-3 border border-light-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="">اختر طريقة التوصيل</option>
                                {deliveryMethods.map(method => (
                                    <option key={method.id} value={method.id}>
                                        {method.name} - {method.description} - {"ر.س " + method.price}
                                    </option>
                                ))}
                            </Field>
                            <ErrorMessage
                                name="deliveryMethodId"
                                component="div"
                                className="text-danger-500 text-sm mt-1"
                            />
                        </div>

                        {/* Payment Method */}
                        <div className="mb-8">
                            <h3 className="font-bold text-light-800 mb-4 flex items-center">
                                <FaCreditCard className="ml-2 text-light-500" />
                                طريقة الدفع
                            </h3>
                            <div className="space-y-3 grid grid-cols-2 gap-3">
                                {/* Mada Option */}
                                <label className="flex items-center p-4 border border-light-200 rounded-lg cursor-pointer hover:border-primary-500">
                                    <Field
                                        type="radio"
                                        name="paymentMethod"
                                        value="mada"
                                        className="ml-3 h-5 w-5 text-primary-600"
                                    />
                                    <div className="flex items-center">
                                        <img
                                            src={madaImage}
                                            alt="Mada"
                                            className="h-6 ml-2"
                                        />
                                        <span>مدى</span>
                                    </div>
                                </label>

                                {/* Visa Option */}
                                <label className="flex items-center p-4 border border-light-200 rounded-lg cursor-pointer hover:border-primary-500">
                                    <Field
                                        type="radio"
                                        name="paymentMethod"
                                        value="visa"
                                        className="ml-3 h-5 w-5 text-primary-600"
                                    />
                                    <div className="flex items-center">
                                        <img
                                            src={visaImage}
                                            alt="Visa"
                                            className="h-6 ml-2"
                                        />
                                        <span>فيزا</span>
                                    </div>
                                </label>

                                {/* MasterCard Option */}
                                <label className="flex items-center p-4 border border-light-200 rounded-lg cursor-pointer hover:border-primary-500">
                                    <Field
                                        type="radio"
                                        name="paymentMethod"
                                        value="master"
                                        className="ml-3 h-5 w-5 text-primary-600"
                                    />
                                    <div className="flex items-center">
                                        <img
                                            src={masterCardImage}
                                            alt="MasterCard"
                                            className="h-6 ml-2"
                                        />
                                        <span>ماستركارد</span>
                                    </div>
                                </label>

                                <label className="flex items-center p-4 border border-light-200 rounded-lg cursor-pointer hover:border-primary-500">
                                    <Field
                                        type="radio"
                                        name="paymentMethod"
                                        value="CashOnDelivery" // Cash on Delivery
                                        className="ml-3 h-5 w-5 text-primary-600"
                                    />
                                    <div className="flex items-center">
                                        <FaTruck className="text-light-600 ml-2" />
                                        <span>الدفع عند الاستلام</span>
                                    </div>
                                </label>
                            </div>
                            <ErrorMessage
                                name="paymentMethod"
                                component="div"
                                className="text-danger-500 text-sm mt-1"
                            />
                        </div>

                        {/* Coupon Code */}
                        <div className="mb-6">
                            <label className="block text-light-700 font-medium mb-2">
                                رمز الخصم (يمكنك استخدام الكوبون مرة واحدة)
                            </label>
                            <Field
                                type="text"
                                name="couponId"
                                placeholder="أدخل رمز الخصم (اختياري) "
                                className="w-full p-3 border border-light-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting || userAddresses.length === 0 || userPhoneNumbers.length === 0}
                            className={`w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-medium flex items-center justify-center transition-colors ${(userAddresses.length === 0 || userPhoneNumbers.length === 0)
                                ? 'opacity-50 cursor-not-allowed'
                                : 'hover:bg-primary-700'
                                }`}
                        >
                            {isSubmitting ? 'جاري معالجة الطلب...' : 'تأكيد الطلب'}
                        </button>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default CheckoutForm;