import React, { useState, useEffect } from 'react';
import { FaPlus, FaTrash, FaUpload, FaInfoCircle, FaPercentage, FaTag, FaCalendarAlt } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { getAllBrandsAsync } from '../store/slices/brandSlice';
import { getAllCategoriesAsync } from '../store/slices/categorySlice';
import { getOneProductForAdminAsync, updateProductAsync } from '../store/slices/productSlice';
import { useParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { Editor } from 'react-draft-wysiwyg';
import { EditorState, ContentState, convertToRaw } from 'draft-js';
import htmlToDraft from 'html-to-draftjs';
import draftToHtml from 'draftjs-to-html';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';

const UpdateProductPage = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [activeTab, setActiveTab] = useState('basic');
    const [isLoading, setIsLoading] = useState(false);
    const tabs = ['basic', 'images', 'pricing', 'discount'];
    const isLastTab = activeTab === tabs[tabs.length - 1];
    const [editorState, setEditorState] = useState(EditorState.createEmpty());

    const { token } = useSelector((state) => state.auth);
    const { brands } = useSelector((state) => state.brand);
    const { categories } = useSelector((state) => state.category);
    const { productForAdmin } = useSelector((state) => state.product);
    // Initialize editor with product description
    useEffect(() => {
        if (productForAdmin?.description) {
            const contentBlock = htmlToDraft(productForAdmin.description);
            if (contentBlock) {
                const contentState = ContentState.createFromBlockArray(contentBlock.contentBlocks);
                setEditorState(EditorState.createWithContent(contentState));
            }
        }
    }, [productForAdmin]);

    console.log(productForAdmin);

    // Yup validation schema
    const validationSchema = Yup.object({
        name: Yup.string().required('اسم المنتج مطلوب'),
        description: Yup.string().required('الوصف مطلوب'),
        categoryId: Yup.string().required('الفئة مطلوبة'),
        brandId: Yup.string().required(),
        SKU: Yup.string().required("ال SKU مطلوب"),
        isActive: Yup.boolean(),
        price: Yup.number()
            .min(0.01, 'السعر يجب أن يكون أكبر من 0')
            .required('السعر مطلوب')
            .typeError('السعر يجب أن يكون رقمًا'),
        stockQuantity: Yup.number()
            .min(0, 'كمية المخزون يجب ألا تكون سالبة')
            .required('كمية المخزون مطلوبة')
            .typeError('كمية المخزون يجب أن تكون رقمًا'),
        soldCount: Yup.number()
            .min(0, 'عدد المبيعات يجب ألا يكون سالبًا')
            .nullable()
            .typeError('عدد المبيعات يجب أن يكون رقمًا'),
        discount: Yup.object({
            isActive: Yup.boolean(),
            discountType: Yup.number().when('isActive', {
                is: true,
                then: () => Yup.number().required('نوع الخصم مطلوب'), // ← wrapped in function
            }),
            value: Yup.number()
                .transform((value, originalValue) => {
                    // Convert empty string to undefined to trigger required validation
                    if (originalValue === '') return undefined;
                    // Convert string to number
                    return Number(originalValue);
                })
                .when('isActive', {
                    is: true,
                    then: (schema) =>
                        schema
                            .min(0.1, 'قيمة الخصم يجب أن تكون على الأقل 0.1')
                            .required('قيمة الخصم مطلوبة')
                            .test(
                                'max-discount',
                                'قيمة الخصم غير صالحة',
                                function (value) {
                                    const { discountType } = this.parent; // Use this.parent directly for discount properties
                                    const price = this.options.context?.price || this.parent.price; // Access price from the top-level form

                                    if (!price || !value) {
                                        return true;
                                    }

                                    if (discountType === 1) {
                                        if (value >= 100) {
                                            return this.createError({ message: 'نسبة الخصم يجب أن تكون أقل من 100%' });
                                        }
                                    }

                                    if (discountType === 2) {
                                        if (value >= price) {
                                            return this.createError({ message: 'مبلغ الخصم يجب أن يكون أقل من سعر المنتج' });
                                        }
                                    }

                                    return true;
                                }
                            ),
                }),
            startDate: Yup.date().when('isActive', {
                is: true,
                then: () => Yup.date()
                    .required('تاريخ البدء مطلوب')
                    .typeError('تاريخ البدء غير صالح'),
            }),
            endDate: Yup.date().when('isActive', {
                is: true,
                then: () => Yup.date()
                    .required('تاريخ الانتهاء مطلوب')
                    .typeError('تاريخ الانتهاء غير صالح')
                    .min(Yup.ref('startDate'), 'تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء'),
            }),
        }),
    });

    // دالة مساعدة لتهيئة التاريخ
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        try {
            // نأخذ أول 10 أحرف من السلسلة (YYYY-MM-DD)
            return dateString.substring(0, 10);
        } catch {
            return '';
        }
    };

    // Formik setup
    const formik = useFormik({
        initialValues: {
            name: productForAdmin.name || '',
            description: productForAdmin.description || '',
            price: productForAdmin.price || '',
            stockQuantity: productForAdmin.stockQuantity || '',
            SKU: productForAdmin.sku || '',
            isActive: productForAdmin.isActive !== undefined ? productForAdmin.isActive : true,
            categoryId: productForAdmin.categoryId || '',
            brandId: productForAdmin.brandId || '',
            soldCount: productForAdmin.soldCount || 0,
            discount: {
                discountType: productForAdmin.discountDto?.discountType !== undefined ? productForAdmin.discountDto?.discountType : 1,
                value: productForAdmin.hasDiscount ? productForAdmin.discountDto?.value : '',
                startDate: productForAdmin.hasDiscount ? formatDateForInput(productForAdmin.discountDto?.startDate) : '',
                endDate: productForAdmin.hasDiscount ? formatDateForInput(productForAdmin.discountDto?.endDate) : '',
                isActive: productForAdmin.hasDiscount || false,
            },
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: async (values) => {
            if (!isLastTab) return;
            setIsLoading(true);
            const payload = {
                ...values,
                id,
                newImageFiles: image ? image : null,
                categoryId: values.categoryId || null,
                brandId: values.brandId || null,
            };

            if (payload.discount.isActive == false || payload.discount?.discountType == 0) {
                console.log("did not has discount");
                console.log(payload.discount);
                delete payload.discount;
            }

            console.log(payload);
            try {
                await dispatch(
                    updateProductAsync({
                        token,
                        body: payload
                    })
                ).unwrap();
                setIsLoading(false);
                toast.success('تم تحديث المنتج بنجاح!');
            } catch (error) {
                setIsLoading(false);
                toast.error('حدث خطأ أثناء تحديث المنتج.');
            }
        },
    });

    const handleEditorChange = (state) => {
        setEditorState(state);
        const html = draftToHtml(convertToRaw(state.getCurrentContent()));
        formik.setFieldValue('description', html);
    };

    const uploadImageCallBack = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                resolve({ data: { link: e.target.result } });
            };
            reader.onerror = (e) => {
                reject(e);
            };
            reader.readAsDataURL(file);
        });
    };

    useEffect(() => {
        dispatch(getAllBrandsAsync({ token, params: { pageSize: 100 } }));
        dispatch(getAllCategoriesAsync({ token, params: { pageSize: 100 } }));
        dispatch(getOneProductForAdminAsync({ token, id }))
            .unwrap()
            .then((result) => {
                const product = result.data;
                if (product?.images?.length > 0) {
                    const imageUrl = `https://graduation-project-saif.runasp.net${product.images[0].imageUrl}`;
                    setImagePreview(imageUrl);
                }
            })
            .catch((error) => {
                console.error('Failed to load product:', error);
            });
    }, [dispatch, token, id]);

    const goToNextTab = () => {
        const currentIndex = tabs.indexOf(activeTab);
        if (currentIndex < tabs.length - 1) {
            // Validate current tab
            formik.validateForm().then((errors) => {
                if (activeTab === 'basic' && (errors.name || errors.description || errors.categoryId)) {
                    toast.error('يرجى ملء جميع الحقول المطلوبة في تبويب المعلومات الأساسية.');
                    formik.setTouched({
                        name: true,
                        description: true,
                        categoryId: true,
                    });
                    return;
                }
                if (activeTab === 'pricing' && (errors.price || errors.stockQuantity)) {
                    toast.error('يرجى ملء السعر وكمية المخزون في تبويب التسعير والمخزون.');
                    formik.setTouched({
                        price: true,
                        stockQuantity: true,
                    });
                    return;
                }
                if (activeTab === 'discount' && formik.values.discount.isActive && (
                    errors.discount?.discountType ||
                    errors.discount?.value ||
                    errors.discount?.startDate ||
                    errors.discount?.endDate
                )) {
                    toast.error('يرجى ملء جميع حقول الخصم المطلوبة.');
                    formik.setTouched({
                        discount: {
                            discountType: true,
                            value: true,
                            startDate: true,
                            endDate: true,
                        },
                    });
                    return;
                }
                setActiveTab(tabs[currentIndex + 1]);
            });
        }
    };

    const goToPreviousTab = () => {
        const currentIndex = tabs.indexOf(activeTab);
        if (currentIndex > 0) {
            setActiveTab(tabs[currentIndex - 1]);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !isLastTab) {
            e.preventDefault();
            goToNextTab();
        }
    };

    const handleImageChange = (e) => {
        if (e.target.files.length > 0) {
            if (image) {
                toast.info('يمكنك رفع صورة واحدة فقط للمنتج.')
                return;
            }
            const file = e.target.files[0];
            const previewUrl = URL.createObjectURL(file);
            setImage(file);
            setImagePreview(previewUrl);
        }
    };

    const removeImage = () => {
        setImage(null);
        setImagePreview(null);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-light-50 to-light-100 p-4 md:p-8" dir="rtl">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-light-800">تحديث المنتج</h1>
                        <p className="text-light-600 mt-2">قم بتعديل التفاصيل لتحديث المنتج في متجرك</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                            <div className="border-b border-light-200">
                                <div className="flex space-x-4 px-6">
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() => setActiveTab(tab)}
                                            className={`py-4 px-1 font-medium text-sm border-b-2 transition-colors ${activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-light-500 hover:text-light-700'}`}
                                        >
                                            {tab === 'basic' && 'المعلومات الأساسية'}
                                            {tab === 'images' && 'صورة المنتج'}
                                            {tab === 'pricing' && 'التسعير والمخزون'}
                                            {tab === 'discount' && 'الخصم'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <form onSubmit={formik.handleSubmit} onKeyDown={handleKeyDown} className="p-6">
                                {activeTab === 'basic' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h3 className="text-lg font-medium text-light-800 mb-4">تفاصيل المنتج</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">
                                                        اسم المنتج <span className="text-danger-500">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        value={formik.values.name}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.name && formik.errors.name ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                        placeholder="مثال: سماعات لاسلكية مميزة"
                                                    />
                                                    {formik.touched.name && formik.errors.name && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.name}</p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">رمز التخزين (SKU)</label>
                                                    <input
                                                        type="text"
                                                        name="SKU"
                                                        value={formik.values.SKU}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.SKU && formik.errors.SKU ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                        placeholder="مثال: PROD-12345"
                                                    />
                                                    {formik.touched.SKU && formik.errors.SKU && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.SKU}</p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">
                                                        الفئة <span className="text-danger-500">*</span>
                                                    </label>
                                                    <select
                                                        name="categoryId"
                                                        value={formik.values.categoryId}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.categoryId && formik.errors.categoryId ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                    >
                                                        <option value="">اختر فئة</option>
                                                        {categories.map((category) => (
                                                            <option key={category.id} value={category.id}>
                                                                {category.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {formik.touched.categoryId && formik.errors.categoryId && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.categoryId}</p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">العلامة التجارية</label>
                                                    <select
                                                        name="brandId"
                                                        value={formik.values.brandId}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.brandId && formik.errors.brandId ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                    >
                                                        <option value="">اختر علامة تجارية</option>
                                                        {brands.map((brand) => (
                                                            <option key={brand.id} value={brand.id}>
                                                                {brand.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {formik.touched.brandId && formik.errors.brandId && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.brandId}</p>
                                                    )}
                                                </div>
                                                <div className="md:col-span-2 space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">
                                                        الوصف <span className="text-danger-500">*</span>
                                                    </label>
                                                    <div className={`border rounded-lg ${formik.touched.description && formik.errors.description ? 'border-danger-500' : 'border-light-300'}`}>
                                                        <Editor
                                                            editorState={editorState}
                                                            onEditorStateChange={handleEditorChange}
                                                            wrapperClassName="wrapper-class"
                                                            editorClassName="editor-class"
                                                            toolbarClassName="toolbar-class"
                                                            localization={{ locale: 'ar' }}
                                                            editorStyle={{
                                                                minHeight: '200px',
                                                                padding: '10px',
                                                                direction: 'rtl',
                                                                textAlign: 'right'
                                                            }}
                                                            toolbar={{
                                                                options: ['inline', 'blockType', 'fontSize', 'list', 'textAlign', 'colorPicker', 'link', 'image', 'history'],
                                                                inline: { options: ['bold', 'italic', 'underline', 'strikethrough'] },
                                                                blockType: { options: ['Normal', 'H1', 'H2', 'H3', 'Blockquote'] },
                                                                list: { options: ['unordered', 'ordered'] },
                                                                textAlign: { options: ['left', 'center', 'right', 'justify'] },
                                                                image: {
                                                                    uploadCallback: uploadImageCallBack,
                                                                    alt: { present: true, mandatory: false },
                                                                    previewImage: true,
                                                                    inputAccept: 'image/gif,image/jpeg,image/jpg,image/png,image/svg'
                                                                }
                                                            }}
                                                            placeholder="اكتب وصف المنتج هنا..."
                                                        />
                                                    </div>
                                                    {formik.touched.description && formik.errors.description && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.description}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        id="isActive"
                                                        name="isActive"
                                                        checked={formik.values.isActive}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        className="h-4 w-4 text-primary-600 border-light-300 rounded focus:ring-primary-500"
                                                    />
                                                    <label htmlFor="isActive" className="mr-2 block text-sm text-light-700">
                                                        المنتج نشط ومرئي للعملاء
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'images' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h3 className="text-lg font-medium text-light-800 mb-4">صورة المنتج</h3>
                                            <p className="text-light-600 mb-6">ارفع صورة عالية الجودة لعرض منتجك. يمكن رفع صورة واحدة فقط.</p>
                                            <div className="mb-8">
                                                <div className="flex items-center justify-center w-full">
                                                    <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer bg-light-50 hover:bg-light-100 transition-colors group border-light-300">
                                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                            <FaUpload className="w-10 h-10 mb-3 text-light-400 group-hover:text-primary-500 transition-colors" />
                                                            <p className="mb-2 text-sm text-light-500 group-hover:text-light-700">
                                                                <span className="font-semibold">انقر للرفع</span> أو اسحب الصورة
                                                            </p>
                                                            <p className="text-xs text-light-500 group-hover:text-light-600">
                                                                PNG، JPG، GIF بحد أقصى 10 ميجابايت
                                                            </p>
                                                        </div>
                                                        <input
                                                            type="file"
                                                            className="hidden"
                                                            onChange={handleImageChange}
                                                            accept="image/*"
                                                        />
                                                    </label>
                                                </div>
                                            </div>
                                            {imagePreview && (
                                                <div>
                                                    <h4 className="text-md font-medium text-light-700 mb-4">
                                                        {image ? 'الصورة الجديدة (لم تُحمّل بعد)' : 'الصورة الحالية من السيرفر'}
                                                    </h4>
                                                    <div className="relative group h-52 w-52">
                                                        <div className="aspect-square overflow-hidden rounded-lg border border-light-200">
                                                            <img
                                                                src={imagePreview}
                                                                alt="معاينة الصورة"
                                                                className="w-full h-full object-contain transition-transform group-hover:scale-105"
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={removeImage}
                                                            className="absolute top-2 left-2 bg-danger-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                                                        >
                                                            <FaTrash className="w-3 h-3" />
                                                        </button>
                                                        <span className="absolute top-2 right-2 bg-primary-500 text-white text-xs px-2 py-1 rounded">
                                                            الصورة الرئيسية
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'pricing' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h3 className="text-lg font-medium text-light-800 mb-4">التسعير والمخزون</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">
                                                        السعر ($) <span className="text-danger-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                                            <span className="text-light-500 sm:text-sm">$</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            name="price"
                                                            value={formik.values.price}
                                                            onChange={formik.handleChange}
                                                            onBlur={formik.handleBlur}
                                                            min="0.01"
                                                            step="0.01"
                                                            className={`pr-7 w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.price && formik.errors.price ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                    {formik.touched.price && formik.errors.price && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.price}</p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">
                                                        كمية المخزون <span className="text-danger-500">*</span>
                                                    </label>
                                                    <input
                                                        type="number"
                                                        name="stockQuantity"
                                                        value={formik.values.stockQuantity}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        min="0"
                                                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.stockQuantity && formik.errors.stockQuantity ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                        placeholder="مثال: 100"
                                                    />
                                                    {formik.touched.stockQuantity && formik.errors.stockQuantity && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.stockQuantity}</p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">عدد المبيعات</label>
                                                    <input
                                                        type="number"
                                                        name="soldCount"
                                                        value={formik.values.soldCount}
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        min="0"
                                                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.soldCount && formik.errors.soldCount ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                        placeholder="مثال: 50"
                                                    />
                                                    {formik.touched.soldCount && formik.errors.soldCount && (
                                                        <p className="text-danger-500 text-xs mt-1">{formik.errors.soldCount}</p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-light-700">حالة المخزون</label>
                                                    <div className="mt-1">
                                                        <div className="inline-flex items-center px-3 py-2 bg-success-100 text-success-800 rounded-full text-sm font-medium">
                                                            <div className="w-2 h-2 bg-success-500 rounded-full ml-2"></div>
                                                            متوفر في المخزون
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'discount' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h3 className="text-lg font-medium text-light-800 mb-4">إعدادات الخصم</h3>
                                            <div className="flex items-center mb-6">
                                                <input
                                                    type="checkbox"
                                                    id="discountActive"
                                                    name="discount.isActive"
                                                    checked={formik.values.discount.isActive}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                    className="h-4 w-4 text-primary-600 border-light-300 rounded focus:ring-primary-500"
                                                />
                                                <label htmlFor="discountActive" className="mr-2 block text-sm font-medium text-light-700">
                                                    تفعيل الخصم على هذا المنتج
                                                </label>
                                            </div>
                                            {formik.values.discount.isActive && (
                                                <div className="bg-primary-50 rounded-xl p-6 border border-primary-100">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div className="space-y-2">
                                                            <label className="block text-sm font-medium text-light-700">نوع الخصم</label>
                                                            <div className="flex space-x-4">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => formik.setFieldValue('discount.discountType', 1)}
                                                                    className={`flex-1 py-3 px-4 rounded-lg border transition-colors flex items-center justify-center ${formik.values.discount.discountType === 1 ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-light-300 hover:border-light-400'}`}
                                                                >
                                                                    <FaPercentage className="ml-2" />
                                                                    نسبة مئوية
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => formik.setFieldValue('discount.discountType', 2)}
                                                                    className={`flex-1 py-3 px-4 rounded-lg border transition-colors flex items-center justify-center ${formik.values.discount.discountType === 2 ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-light-300 hover:border-light-400'}`}
                                                                >
                                                                    <FaTag className="ml-2" />
                                                                    مبلغ ثابت
                                                                </button>
                                                            </div>
                                                            {formik.touched.discount?.discountType && formik.errors.discount?.discountType && (
                                                                <p className="text-danger-500 text-xs mt-1">{formik.errors.discount.discountType}</p>
                                                            )}
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="block text-sm font-medium text-light-700">
                                                                {formik.values.discount.discountType === 1 ? 'نسبة الخصم' : 'مبلغ الخصم'}
                                                            </label>
                                                            <div className="relative">
                                                                {formik.values.discount.discountType === 1 ? (
                                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                                        <span className="text-light-500 sm:text-sm">%</span>
                                                                    </div>
                                                                ) : (
                                                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                                                        <span className="text-light-500 sm:text-sm">$</span>
                                                                    </div>
                                                                )}
                                                                <input
                                                                    type="number"
                                                                    name="discount.value"
                                                                    value={formik.values.discount.value}
                                                                    onChange={formik.handleChange}
                                                                    onBlur={formik.handleBlur}
                                                                    min="1"
                                                                    max={formik.values.discount.discountType === 1 ? '100' : '1000'}
                                                                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.discount?.value && formik.errors.discount?.value ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'} ${formik.values.discount.discountType === 0 ? 'pr-10' : 'pl-7'}`}
                                                                    placeholder={formik.values.discount.discountType === 1 ? 'مثال: 20' : 'مثال: 15.99'}
                                                                />
                                                            </div>
                                                            {formik.touched.discount?.value && formik.errors.discount?.value && (
                                                                <p className="text-danger-500 text-xs mt-1">{formik.errors.discount.value}</p>
                                                            )}
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="block text-sm font-medium text-light-700">تاريخ البدء</label>
                                                            <div className="relative">
                                                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                                                    <FaCalendarAlt className="text-light-400" />
                                                                </div>
                                                                <input
                                                                    type="date"
                                                                    name="discount.startDate"
                                                                    value={formik.values.discount.startDate}
                                                                    onChange={formik.handleChange}
                                                                    onBlur={formik.handleBlur}
                                                                    className={`pr-10 w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.discount?.startDate && formik.errors.discount?.startDate ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                                />
                                                            </div>
                                                            {formik.touched.discount?.startDate && formik.errors.discount?.startDate && (
                                                                <p className="text-danger-500 text-xs mt-1">{formik.errors.discount.startDate}</p>
                                                            )}
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="block text-sm font-medium text-light-700">تاريخ الانتهاء</label>
                                                            <div className="relative">
                                                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                                                    <FaCalendarAlt className="text-light-400" />
                                                                </div>
                                                                <input
                                                                    type="date"
                                                                    name="discount.endDate"
                                                                    value={formik.values.discount.endDate}
                                                                    onChange={formik.handleChange}
                                                                    onBlur={formik.handleBlur}
                                                                    className={`pr-10 w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-right ${formik.touched.discount?.endDate && formik.errors.discount?.endDate ? 'border-danger-500 focus:ring-danger-500' : 'border-light-300 focus:ring-primary-500 focus:border-primary-500'}`}
                                                                />
                                                            </div>
                                                            {formik.touched.discount?.endDate && formik.errors.discount?.endDate && (
                                                                <p className="text-danger-500 text-xs mt-1">{formik.errors.discount.endDate}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="mt-6 p-4 bg-white rounded-lg border border-light-200">
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <p className="text-sm font-medium text-light-700">السعر بعد الخصم</p>
                                                                {formik.values.price && formik.values.discount.value ? (
                                                                    <p className="text-2xl font-bold text-primary-600">
                                                                        $
                                                                        {(
                                                                            formik.values.discount.discountType === 1
                                                                                ? formik.values.price * (1 - formik.values.discount.value / 100)
                                                                                : formik.values.price - formik.values.discount.value
                                                                        ).toFixed(2)}
                                                                    </p>
                                                                ) : (
                                                                    <p className="text-light-500">أدخل السعر وقيمة الخصم لحساب السعر</p>
                                                                )}
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-sm text-light-500">السعر الأصلي</p>
                                                                <p className="text-lg font-medium text-light-900"> ر.س {formik.values.price || '0.00'}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </form>
                            <div className="flex justify-between items-center pt-8 border-t border-light-200">
                                <div>
                                    {activeTab !== tabs[0] && (
                                        <button
                                            type="button"
                                            onClick={goToPreviousTab}
                                            className="px-5 py-2.5 text-light-700 font-medium rounded-lg hover:bg-light-100 transition-colors"
                                        >
                                            السابق
                                        </button>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 p-6 pt-0">
                                    {!isLastTab ? (
                                        <button
                                            type="button"
                                            onClick={goToNextTab}
                                            className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
                                        >
                                            التالي
                                        </button>
                                    ) : (
                                        <button
                                            type="submit"
                                            onClick={formik.handleSubmit}
                                            disabled={isLoading}
                                            className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center disabled:opacity-50"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <svg
                                                        className="animate-spin -mr-1 ml-2 h-4 w-4 text-white"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path
                                                            className="opacity-75"
                                                            fill="currentColor"
                                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                        ></path>
                                                    </svg>
                                                    جارٍ الحفظ...
                                                </>
                                            ) : (
                                                <>
                                                    <FaPlus className="ml-2" />
                                                    تحديث المنتج
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                            <h3 className="text-lg font-medium text-light-800 mb-4">حالة المنتج</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-light-600">الظهور</span>
                                    <span className="px-3 py-1 bg-success-100 text-success-800 rounded-full text-sm font-medium">
                                        {formik.values.isActive ? 'نشط' : 'غير نشط'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-light-600">تاريخ الإنشاء</span>
                                    <span className="text-light-900 font-medium">{productForAdmin?.createdAt ? new Intl.DateTimeFormat('ar-EG', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    }).format(new Date(productForAdmin.createdAt))
                                        : 'لم يُحدث'
                                    }</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-light-600">آخر تحديث</span>
                                    <span className="text-light-900 font-medium">{productForAdmin?.updatedAt ? new Intl.DateTimeFormat('ar-EG', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    }).format(new Date(productForAdmin.updatedAt))
                                        : 'لم يُحدث'
                                    }</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h3 className="text-lg font-medium text-light-800 mb-4">نصائح</h3>
                            <ul className="space-y-3">
                                <li className="flex items-start">
                                    <div className="flex-shrink-0 mt-1">
                                        <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                                            <FaInfoCircle className="text-primary-500 text-sm" />
                                        </div>
                                    </div>
                                    <p className="mr-3 text-sm text-light-600">استخدم صورة واضحة وعالية الجودة لعرض منتجك.</p>
                                </li>
                                <li className="flex items-start">
                                    <div className="flex-shrink-0 mt-1">
                                        <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                                            <FaInfoCircle className="text-primary-500 text-sm" />
                                        </div>
                                    </div>
                                    <p className="mr-3 text-sm text-light-600">كن وصفيًا وسلط الضوء على الميزات الرئيسية في وصف المنتج.</p>
                                </li>
                                <li className="flex items-start">
                                    <div className="flex-shrink-0 mt-1">
                                        <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                                            <FaInfoCircle className="text-primary-500 text-sm" />
                                        </div>
                                    </div>
                                    <p className="mr-3 text-sm text-light-600">حدد مستويات المخزون بدقة لتجنب البيع الزائد.</p>
                                </li>
                                <li className="flex items-start">
                                    <div className="flex-shrink-0 mt-1">
                                        <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                                            <FaInfoCircle className="text-primary-500 text-sm" />
                                        </div>
                                    </div>
                                    <p className="mr-3 text-sm text-light-600">استخدم الخصومات بشكل استراتيجي لتعزيز المبيعات خلال العروض الترويجية.</p>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UpdateProductPage;
