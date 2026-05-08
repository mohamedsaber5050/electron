import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    getAllDeliveryMethodsAsync,
    deleteDeliveryMethodAsync,
    addDeliveryMethodAsync,
    updateDeliveryMethodAsync
} from '../store/slices/deliveryMethodsSlice.js';
import { FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import ConfirmationModal from '../dashboardComponents/ConfirmationModal.jsx';
import { useState } from 'react';
import { renderPrice } from '../utils/renderPrice.jsx';

// Yup validation schema
const validationSchema = Yup.object({
    name: Yup.string()
        .required('اسم طريقة التوصيل مطلوب')
        .min(2, 'يجب أن يكون الاسم أطول من حرفين'),
    price: Yup.number()
        .typeError('يجب أن يكون السعر رقمًا')
        .required('سعر الشحن مطلوب')
        .positive('يجب أن يكون السعر أكبر من 0'),
    description: Yup.string()
        .max(500, 'الوصف طويل جدًا (الحد الأقصى 500 حرف)')
});

const DeliveryMethodsPage = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const { deliveryMethods, loading, error } = useSelector(state => state.deliveryMethod);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [methodToDelete, setMethodToDelete] = useState(null);
    const [currentMethod, setCurrentMethod] = useState(null);

    useEffect(() => {
        dispatch(getAllDeliveryMethodsAsync({ token: token }));
    }, [dispatch, token]);

    // Formik setup
    const formik = useFormik({
        initialValues: {
            name: '',
            description: '',
            price: ''
        },
        validationSchema,
        onSubmit: (values, { resetForm }) => {
            const body = {
                name: values.name,
                description: values.description,
                price: values.price
            };

            if (editMode) {
                dispatch(updateDeliveryMethodAsync({
                    body: { ...body, id: currentMethod.id },
                    token
                })).then(() => {
                    dispatch(getAllDeliveryMethodsAsync({ token }));
                });
            } else {
                dispatch(addDeliveryMethodAsync({ body, token })).then(() => {
                    dispatch(getAllDeliveryMethodsAsync({ token }));
                });
            }

            handleCloseModal();
            resetForm();
        }
    });

    const handleEdit = (method) => {
        setCurrentMethod(method);
        formik.setValues({
            name: method.name,
            description: method.description,
            price: method.price // Fixed: Corrected from method.description to method.price
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDeleteClick = (method) => {
        setMethodToDelete(method);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        if (methodToDelete) {
            dispatch(deleteDeliveryMethodAsync({
                id: methodToDelete.id,
                token: token
            }));
        }
        setShowDeleteModal(false);
        setMethodToDelete(null);
    };

    const cancelDelete = () => {
        setShowDeleteModal(false);
        setMethodToDelete(null);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditMode(false);
        formik.resetForm();
    };

    return (
        <div className="min-h-screen p-4 md:p-6">
            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-light-900">طرق التوصيل</h1>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                    >
                        <FaPlus className="ml-2" />
                        إضافة طريقة جديدة
                    </button>
                </div>

                {/* Loading State */}
                {loading && !deliveryMethods.length && (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
                    </div>
                )}

                {/* Error State */}
                {error && !loading && (
                    <div className="bg-danger-50 text-danger-700 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Delivery Methods Table */}
                {!loading && !error && deliveryMethods.length > 0 && (
                    <div className="bg-white rounded-xl shadow overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-right min-w-full">
                                <thead className="bg-light-200">
                                    <tr>
                                        <th className="py-3 px-4 text-light-700 font-semibold">الاسم</th>
                                        <th className="py-3 px-4 text-light-700 font-semibold">السعر</th>
                                        <th className="py-3 px-4 text-light-700 font-semibold">الوصف</th>
                                        <th className="py-3 px-4 text-light-700 font-semibold">الإجراءات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {deliveryMethods.map((method) => (
                                        <tr key={method.id} className="border-t border-light-300 hover:bg-light-50">
                                            <td className="py-3 px-4 text-light-800 font-medium">{method.name}</td>
                                            <td className="py-3 px-4 text-light-800 font-medium">{renderPrice(method.price,"sm")}</td>
                                            <td className="py-3 px-4 text-light-600 max-w-xs">{method.description}</td>
                                            <td className="py-3 px-4">
                                                <div className="flex justify-start gap-3">
                                                    <button
                                                        onClick={() => handleEdit(method)}
                                                        className="text-light-500 hover:text-primary-700 transition-colors"
                                                        title="تعديل"
                                                    >
                                                        <FaEdit className="text-lg" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteClick(method)}
                                                        className="text-danger-500 hover:text-danger-700 transition-colors"
                                                        title="حذف"
                                                    >
                                                        <FaTrash className="text-lg" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && deliveryMethods.length === 0 && (
                    <div className="bg-white rounded-xl shadow p-8 md:p-12 text-center">
                        <div className="text-light-500 mb-6 text-lg">لا توجد طرق توصيل متاحة</div>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                            إضافة طريقة توصيل
                        </button>
                    </div>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
                            <div className="p-4 md:p-6 border-b border-light-300 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-light-900">
                                    {editMode ? 'تعديل طريقة التوصيل' : 'إضافة طريقة توصيل جديدة'}
                                </h2>
                                <button
                                    onClick={handleCloseModal}
                                    className="text-light-500 hover:text-light-700"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={formik.handleSubmit} className="p-4 md:p-6">
                                <div className="mb-4">
                                    <label htmlFor="name" className="block text-light-700 mb-2">
                                        اسم طريقة التوصيل
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formik.values.name}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full px-4 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${formik.touched.name && formik.errors.name ? 'border-danger-500' : 'border-light-300'
                                            }`}
                                        placeholder="أدخل اسم طريقة التوصيل"
                                    />
                                    {formik.touched.name && formik.errors.name && (
                                        <div className="text-danger-500 text-sm mt-1">{formik.errors.name}</div>
                                    )}
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="price" className="block text-light-700 mb-2">
                                        سعر الشحن
                                    </label>
                                    <input
                                        type="text"
                                        id="price"
                                        name="price"
                                        value={formik.values.price}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full px-4 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${formik.touched.price && formik.errors.price ? 'border-danger-500' : 'border-light-300'
                                            }`}
                                        placeholder="ادخل سعر الشحن"
                                    />
                                    {formik.touched.price && formik.errors.price && (
                                        <div className="text-danger-500 text-sm mt-1">{formik.errors.price}</div>
                                    )}
                                </div>
                                <div className="mb-6">
                                    <label htmlFor="description" className="block text-light-700 mb-2">
                                        الوصف
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={formik.values.description}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full px-4 py-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${formik.touched.description && formik.errors.description ? 'border-danger-500' : 'border-light-300'
                                            }`}
                                        rows="3"
                                        placeholder="أدخل وصف طريقة التوصيل"
                                    ></textarea>
                                    {formik.touched.description && formik.errors.description && (
                                        <div className="text-danger-500 text-sm mt-1">{formik.errors.description}</div>
                                    )}
                                </div>

                                <div className="flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="px-4 py-2 border border-light-300 text-light-700 rounded-lg hover:bg-light-200 transition-colors"
                                    >
                                        إلغاء
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={formik.isSubmitting}
                                        className={`bg-primary-500 text-white px-4 py-2 rounded-lg transition-colors ${formik.isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-600'
                                            }`}
                                    >
                                        {editMode ? 'حفظ التعديلات' : 'إضافة طريقة'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {showDeleteModal && methodToDelete && (
                    <ConfirmationModal
                        title="تأكيد الحذف"
                        message={`هل أنت متأكد من رغبتك في حذف طريقة التوصيل "${methodToDelete.name}"؟ لن تتمكن من التراجع عن هذا الإجراء.`}
                        onConfirm={confirmDelete}
                        onCancel={cancelDelete}
                    />
                )}
            </div>
        </div>
    );
};

export default DeliveryMethodsPage;