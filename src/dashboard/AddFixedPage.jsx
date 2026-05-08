import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaSave, FaSpinner } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import {
    addFixedPageAsync,
    updateFixedPageAsync,
    getOneFixedPageAsync
} from '../store/slices/fixedPageSlice';
import { Editor } from 'react-draft-wysiwyg';
import { EditorState, ContentState, convertToRaw, convertFromHTML } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';

// Validation schema
const pageSchema = Yup.object().shape({
    title: Yup.string()
        .required('العنوان مطلوب')
        .min(3, 'العنوان يجب أن يكون على الأقل 3 أحرف')
        .max(100, 'العنوان لا يجب أن يتجاوز 100 حرف'),
    content: Yup.string()
        .required('المحتوى مطلوب')
        .min(20, 'المحتوى يجب أن يكون على الأقل 20 حرفاً')
});

const AddFixedPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();
    const { token } = useSelector(state => state.auth);
    const fixedPageState = useSelector(state => state.fixedPage);
    const { fixedPage, loading, error, message } = fixedPageState;

    const isEditing = !!id;

    // Initialize editor state
    const [editorState, setEditorState] = useState(EditorState.createEmpty());

    // Formik initialization
    const formik = useFormik({
        initialValues: {
            id: '',
            title: '',
            content: ''
        },
        validationSchema: pageSchema,
        onSubmit: (values) => {
            if (isEditing) {
                dispatch(updateFixedPageAsync({
                    body: values,
                    token
                })).then(() => {
                    navigate('/dashboard/fixed-pages');
                });
            } else {
                dispatch(addFixedPageAsync({
                    body: values,
                    token
                })).then(() => {
                    navigate('/dashboard/fixed-pages');
                });
            }
        }
    });

    // Fetch page data if editing
    useEffect(() => {
        if (id) {
            dispatch(getOneFixedPageAsync({ token, id }));
        }
    }, [token, dispatch, id]);

    // Populate form and editor when data is available
    useEffect(() => {
        if (fixedPage && id) {
            formik.setValues({
                id: fixedPage.id,
                title: fixedPage.title,
                content: fixedPage.content
            });
            // Convert HTML content to Draft.js EditorState
            const blocksFromHTML = convertFromHTML(fixedPage.content || '');
            const contentState = ContentState.createFromBlockArray(
                blocksFromHTML.contentBlocks,
                blocksFromHTML.entityMap
            );
            setEditorState(EditorState.createWithContent(contentState));
        }
    }, [fixedPage, id]);

    // Handle editor changes
    const handleEditorChange = (newEditorState) => {
        setEditorState(newEditorState);
        const content = stateToHTML(newEditorState.getCurrentContent());
        formik.setFieldValue('content', content);
    };

    return (
        <div className="p-6 bg-light-100 min-h-screen">
            <div className="max-w-4xl mx-auto">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/dashboard/fixed-pages')}
                    className="flex items-center gap-2 text-primary-500 mb-6 hover:text-primary-700 transition-colors"
                >
                    <FaArrowLeft />
                    العودة إلى قائمة الصفحات
                </button>

                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-light-900">
                        {isEditing ? 'تعديل الصفحة' : 'إضافة صفحة جديدة'}
                    </h1>
                </div>

                {/* Form */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                    <form onSubmit={formik.handleSubmit}>
                        <input type="hidden" name="id" value={formik.values.id} />

                        <div className="mb-6">
                            <label className="block text-gray-700 mb-2 font-medium">العنوان</label>
                            <input
                                type="text"
                                name="title"
                                className={`w-full p-3 border rounded-lg text-lg ${formik.touched.title && formik.errors.title
                                    ? 'border-danger-500'
                                    : 'border-light-300'
                                    }`}
                                value={formik.values.title}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                placeholder="أدخل عنوان الصفحة"
                            />
                            {formik.touched.title && formik.errors.title && (
                                <p className="text-danger-500 mt-1">{formik.errors.title}</p>
                            )}
                        </div>

                        <div className="mb-6">
                            <label className="block text-gray-700 mb-2 font-medium">المحتوى</label>
                            <div className="border border-gray-300 rounded-lg overflow-hidden">
                                <Editor
                                    editorState={editorState}
                                    onEditorStateChange={handleEditorChange}
                                    wrapperClassName="wrapper-class"
                                    editorClassName="editor-class"
                                    toolbarClassName="toolbar-class"
                                    toolbar={{
                                        options: ['inline', 'blockType', 'list', 'textAlign', 'link', 'image', 'history'],
                                        inline: { options: ['bold', 'italic', 'underline', 'strikethrough'] },
                                        blockType: { options: ['Normal', 'H1', 'H2', 'H3'] },
                                        list: { options: ['unordered', 'ordered'] },
                                        textAlign: { options: ['left', 'center', 'right', 'justify'] },
                                    }}
                                    localization={{
                                        locale: 'ar',
                                    }}
                                    editorStyle={{
                                        minHeight: '300px',
                                        direction: 'rtl',
                                        textAlign: 'right',
                                        padding: '10px'
                                    }}
                                    placeholder="أكتب محتوى الصفحة هنا..."
                                />
                            </div>
                            {formik.touched.content && formik.errors.content && (
                                <p className="text-danger-500 mt-1">{formik.errors.content}</p>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button
                                type="button"
                                onClick={() => navigate('/dashboard/fixed-pages')}
                                className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-300"
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 flex items-center gap-2 transition-colors"
                                disabled={loading || formik.isSubmitting}
                            >
                                {loading || formik.isSubmitting ? (
                                    <FaSpinner className="animate-spin" />
                                ) : (
                                    <FaSave />
                                )}
                                {isEditing ? 'تحديث الصفحة' : 'إضافة الصفحة'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddFixedPage;