import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
    FaSave,
    FaEdit,
    FaTimes,
    FaGlobe,
    FaShareAlt,
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaReceipt,
    FaFacebook,
    FaTwitter,
    FaInstagram,
    FaSnapchat,
    FaTiktok,
    FaYoutube,
    FaToggleOn,
    FaToggleOff,
    FaStore,
    FaHeadset,
    FaInfoCircle
} from 'react-icons/fa';
import {
    getFooterDataAsync,
    addFooterDataAsync,
    updateFooterDataAsync,
    makeFooterFieldsActiveAsync,
    clearError,
    clearMessage
} from '../store/slices/footerSlice';

const DashFooter = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const footerState = useSelector(state => state.footer);
    const [isEditing, setIsEditing] = useState(false);
    const [activeToggles, setActiveToggles] = useState({});
    const [activeTab, setActiveTab] = useState('store');

    // Fetch footer data on component mount
    useEffect(() => {
        dispatch(getFooterDataAsync({ token }));
    }, [dispatch, token]);

    // Set active toggles based on fetched data
    useEffect(() => {
        if (footerState.data) {
            const toggles = {};
            Object.keys(footerState.data).forEach(key => {
                if (key.startsWith('is') && key.endsWith('Enabled')) {
                    toggles[key] = footerState.data[key];
                }
            });
            setActiveToggles(toggles);

            if (!footerState.data.id) {
                setIsEditing(true);
            }
        }
    }, [footerState.data]);

    // Form validation schema
    const validationSchema = Yup.object().shape({
        aboutStore: Yup.string().nullable(),
        taxNumber: Yup.string().nullable(),
        facebookLink: Yup.string().url('يجب أن يكون رابط صحيح').nullable(),
        twitterLink: Yup.string().url('يجب أن يكون رابط صحيح').nullable(),
        instagramLink: Yup.string().url('يجب أن يكون رابط صحيح').nullable(),
        snapchatLink: Yup.string().url('يجب أن يكون رابط صحيح').nullable(),
        tikTokLink: Yup.string().url('يجب أن يكون رابط صحيح').nullable(),
        youTubeLink: Yup.string().url('يجب أن يكون رابط صحيح').nullable(),
        locationLink: Yup.string().url('يجب أن يكون رابط صحيح').nullable(),
        address: Yup.string().nullable(),
        phoneNumber: Yup.string().nullable(),
        email: Yup.string().email('يجب أن يكون بريد إلكتروني صحيح').nullable(),
    });

    // Formik setup
    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            aboutStore: footerState.data?.aboutStore || '',
            taxNumber: footerState.data?.taxNumber || '',
            facebookLink: footerState.data?.facebookLink || '',
            twitterLink: footerState.data?.twitterLink || '',
            instagramLink: footerState.data?.instagramLink || '',
            snapchatLink: footerState.data?.snapchatLink || '',
            tikTokLink: footerState.data?.tikTokLink || '',
            youTubeLink: footerState.data?.youTubeLink || '',
            locationLink: footerState.data?.locationLink || '',
            address: footerState.data?.address || '',
            phoneNumber: footerState.data?.phoneNumber || '',
            email: footerState.data?.email || '',
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                if (footerState.data?.id) {
                    const updateData = {
                        ...values,
                        ...activeToggles
                    };
                    await dispatch(updateFooterDataAsync({
                        token,
                        body: updateData,
                        id: footerState.data.id
                    })).unwrap();
                } else {
                    await dispatch(addFooterDataAsync({ token, body: values })).unwrap();
                }
                setIsEditing(false);
            } catch (error) {
                console.error('Error saving footer data:', error);
            }
        },
    });

    // Handle toggle field activation
    const handleToggle = async (fieldName) => {
        const newValue = !activeToggles[fieldName];

        try {
            if (footerState.data?.id) {
                await dispatch(makeFooterFieldsActiveAsync({
                    token,
                    body: { [fieldName]: newValue },
                    id: footerState.data.id
                })).unwrap();

                setActiveToggles(prev => ({
                    ...prev,
                    [fieldName]: newValue
                }));
            }
        } catch (error) {
            console.error('Error toggling field:', error);
        }
    };

    // Clear messages and errors
    useEffect(() => {
        if (footerState.message) {
            const timer = setTimeout(() => {
                dispatch(clearMessage());
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [footerState.message, dispatch]);

    useEffect(() => {
        if (footerState.error) {
            const timer = setTimeout(() => {
                dispatch(clearError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [footerState.error, dispatch]);

    // Tab configuration
    const tabs = [
        { id: 'store', label: 'معلومات المتجر', icon: <FaStore className="text-lg" /> },
        { id: 'social', label: 'وسائل التواصل', icon: <FaShareAlt className="text-lg" /> },
        { id: 'contact', label: 'معلومات التواصل', icon: <FaHeadset className="text-lg" /> },
    ];

    // Field configuration
    const fieldGroups = {
        store: [
            {
                name: "aboutStore",
                label: "عن المتجر",
                type: "textarea",
                toggleField: "isAboutStoreEnabled",
                icon: <FaInfoCircle className="text-light-600" />
            },
            {
                name: "taxNumber",
                label: "الرقم الضريبي",
                type: "text",
                toggleField: "isTaxNumberEnabled",
                icon: <FaReceipt className="text-light-600" />
            }
        ],
        social: [
            {
                name: "facebookLink",
                label: "رابط الفيسبوك",
                type: "url",
                toggleField: "isFacebookEnabled",
                placeholder: "https://facebook.com/yourpage",
                icon: <FaFacebook className="text-light-600" />
            },
            {
                name: "twitterLink",
                label: "رابط تويتر",
                type: "url",
                toggleField: "isTwitterEnabled",
                placeholder: "https://twitter.com/yourpage",
                icon: <FaTwitter className="text-light-600" />
            },
            {
                name: "instagramLink",
                label: "رابط انستجرام",
                type: "url",
                toggleField: "isInstagramEnabled",
                placeholder: "https://instagram.com/yourpage",
                icon: <FaInstagram className="text-light-600" />
            },
            {
                name: "snapchatLink",
                label: "رابط سناب شات",
                type: "url",
                toggleField: "isSnapchatEnabled",
                placeholder: "https://snapchat.com/add/yourpage",
                icon: <FaSnapchat className="text-light-600" />
            },
            {
                name: "tikTokLink",
                label: "رابط تيك توك",
                type: "url",
                toggleField: "isTikTokEnabled",
                placeholder: "https://tiktok.com/@yourpage",
                icon: <FaTiktok className="text-light-600" />
            },
            {
                name: "youTubeLink",
                label: "رابط يوتيوب",
                type: "url",
                toggleField: "isYouTubeEnabled",
                placeholder: "https://youtube.com/yourchannel",
                icon: <FaYoutube className="text-light-600" />
            }
        ],
        contact: [
            {
                name: "locationLink",
                label: "رابط الموقع",
                type: "url",
                toggleField: "isLocationEnabled",
                placeholder: "https://maps.google.com/...",
                icon: <FaMapMarkerAlt className="text-light-600" />
            },
            {
                name: "address",
                label: "العنوان",
                type: "text",
                toggleField: "isAddressEnabled",
                icon: <FaMapMarkerAlt className="text-light-600" />
            },
            {
                name: "phoneNumber",
                label: "رقم الهاتف",
                type: "tel",
                toggleField: "isPhoneEnabled",
                icon: <FaPhone className="text-light-600" />
            },
            {
                name: "email",
                label: "البريد الإلكتروني",
                type: "email",
                toggleField: "isEmailEnabled",
                icon: <FaEnvelope className="text-light-600" />
            }
        ]
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-light-50 to-light-100 p-6 font-noto-kufi">
            {/* Header */}
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-light-900 mb-2">إدارة بيانات الموقع</h1>
                        <p className="text-light-600">قم بإدارة معلومات المتجر ووسائل التواصل ومعلومات الاتصال</p>
                    </div>

                    <div className="flex items-center gap-3">
                        {isEditing ? (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        if (footerState.data?.id) {
                                            setIsEditing(false);
                                            formik.resetForm();
                                        } else {
                                            window.location.reload();
                                        }
                                    }}
                                    className="flex items-center gap-2 px-6 py-3 bg-light-100 text-light-700 rounded-xl hover:bg-light-200 transition-all duration-200 border border-light-300"
                                >
                                    <FaTimes />
                                    إلغاء
                                </button>
                                <button
                                    onClick={formik.handleSubmit}
                                    disabled={footerState.loading}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all duration-200 border border-light-300 disabled:opacity-50"
                                >
                                    {footerState.loading ? (
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    ) : (
                                        <FaSave />
                                    )}
                                    {footerState.data?.id ? 'حفظ التغييرات' : 'إنشاء البيانات'}
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all duration-200 border border-light-300"
                            >
                                <FaEdit />
                                تعديل البيانات
                            </button>
                        )}
                    </div>
                </div>

                {/* Status Messages */}
                {footerState.message && (
                    <div className="mb-6 p-4 bg-success-50 border border-success-200 text-success-700 rounded-xl">
                        {footerState.message}
                    </div>
                )}

                {footerState.error && (
                    <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-xl">
                        {footerState.error}
                    </div>
                )}

                {/* Info message if no footer exists yet */}
                {!footerState.data?.id && !isEditing && (
                    <div className="mb-6 p-4 bg-primary-50 border border-primary-200 text-primary-700 rounded-xl">
                        لم يتم إنشاء بيانات الموقع بعد. انقر على "تعديل البيانات" لبدء إنشائها.
                    </div>
                )}

                {/* Loading state */}
                {footerState.loading && (
                    <div className="flex justify-center my-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
                    </div>
                )}

                {/* Footer Data Form */}
                {!footerState.loading && (
                    <div className="bg-white rounded-2xl border border-light-300 overflow-hidden">
                        {/* Tabs Navigation */}
                        <div className="border-b border-light-200">
                            <div className="flex overflow-x-auto">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-all duration-200 whitespace-nowrap ${activeTab === tab.id
                                                ? 'border-primary-500 text-primary-600 bg-primary-50'
                                                : 'border-transparent text-light-500 hover:text-light-700'
                                            }`}
                                    >
                                        {tab.icon}
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-6">
                            <form onSubmit={formik.handleSubmit}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {fieldGroups[activeTab].map((field, index) => (
                                        <div key={index} className="relative">
                                            <div className="flex items-center justify-between mb-3">
                                                <label className="flex items-center gap-2 text-sm font-medium text-light-700">
                                                    {field.icon}
                                                    {field.label}
                                                </label>
                                                {footerState.data?.id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggle(field.toggleField)}
                                                        className="flex items-center gap-2 text-sm"
                                                        disabled={!footerState.data?.id}
                                                    >
                                                        {activeToggles[field.toggleField] ? (
                                                            <>
                                                                <FaToggleOn className="text-success-500 text-lg" />
                                                                <span className="text-success-600 text-xs">مفعل</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <FaToggleOff className="text-light-400 text-lg" />
                                                                <span className="text-light-500 text-xs">معطل</span>
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>

                                            {field.type === 'textarea' ? (
                                                <textarea
                                                    name={field.name}
                                                    value={formik.values[field.name]}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                    disabled={!isEditing}
                                                    placeholder={field.placeholder}
                                                    className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${formik.touched[field.name] && formik.errors[field.name]
                                                            ? 'border-danger-300 focus:ring-danger-500 bg-danger-50'
                                                            : 'border-light-200 focus:ring-primary-500 hover:border-light-300'
                                                        } ${!isEditing ? 'bg-light-50 cursor-not-allowed' : 'bg-white'}`}
                                                    rows={4}
                                                />
                                            ) : (
                                                <input
                                                    type={field.type}
                                                    name={field.name}
                                                    value={formik.values[field.name]}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                    disabled={!isEditing}
                                                    placeholder={field.placeholder}
                                                    className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${formik.touched[field.name] && formik.errors[field.name]
                                                            ? 'border-danger-300 focus:ring-danger-500 bg-danger-50'
                                                            : 'border-light-200 focus:ring-primary-500 hover:border-light-300'
                                                        } ${!isEditing ? 'bg-light-50 cursor-not-allowed' : 'bg-white'}`}
                                                />
                                            )}

                                            {formik.touched[field.name] && formik.errors[field.name] && (
                                                <div className="mt-2 text-sm text-danger-600 flex items-center gap-1">
                                                    <span>⚠</span>
                                                    {formik.errors[field.name]}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {isEditing && (
                                    <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-light-200">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (footerState.data?.id) {
                                                    setIsEditing(false);
                                                    formik.resetForm();
                                                } else {
                                                    window.location.reload();
                                                }
                                            }}
                                            className="px-8 py-3 bg-light-100 text-light-700 rounded-xl hover:bg-light-200 transition-all duration-200"
                                        >
                                            إلغاء
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={footerState.loading}
                                            className="px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all duration-200 disabled:opacity-50"
                                        >
                                            {footerState.loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashFooter;