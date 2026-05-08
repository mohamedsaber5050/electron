import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaSave, FaSpinner } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { updateFixedPageAsync, getOneFixedPageAsync } from '../store/slices/fixedPageSlice';
import { Editor } from 'react-draft-wysiwyg';
import { EditorState, ContentState, convertFromHTML } from 'draft-js';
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
        .min(20, 'المحتوى يجب أن يكون على الأقل 20 حرفاً'),
});

const UpdateFixedPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();
    const { token } = useSelector((state) => state.auth);
    const { fixedPage, loading, error, message } = useSelector((state) => state.fixedPage);

    // Initialize editor state
    const [editorState, setEditorState] = useState(EditorState.createEmpty());

    // Formik initialization
    const formik = useFormik({
        initialValues: {
            id: '',
            title: '',
            content: '',
        },
        validationSchema: pageSchema,
        onSubmit: (values) => {
            dispatch(updateFixedPageAsync({ body: values, token })).then(() => {
                navigate('/dashboard/fixed-pages');
            });
        },
    });

    // Fetch page data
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
                content: fixedPage.content,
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

    // Image upload handler
    const uploadImageCallBack = (file) => {
        return new Promise((resolve, reject) => {
            // You need to implement your actual image upload logic here
            // For now, we'll just create a mock response
            setTimeout(() => {
                resolve({
                    data: {
                        link: URL.createObjectURL(file) // This creates a local URL for preview
                    }
                });
            }, 1000);
        });
    };

    return (
        <div className="p-6 bg-light-100 min-h-screen">
            <div className="mx-auto">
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
                    <h1 className="text-2xl font-bold text-light-900">تعديل الصفحة</h1>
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
                                className={`w-full p-3 border rounded-lg text-lg ${formik.touched.title && formik.errors.title ? 'border-danger-500' : 'border-light-300'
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
                                    editorClassName="prose prose-lg max-w-none rtl text-gray-900"
                                    toolbarClassName="toolbar-class"
                                    toolbar={{
                                        options: [
                                            'inline',
                                            'blockType',
                                            'image',
                                            'fontSize',
                                            'fontFamily',
                                            'list',
                                            'textAlign',
                                            'colorPicker',
                                            'link',
                                            'embedded',
                                            'emoji',
                                            'remove',
                                            'history'
                                        ],
                                        inline: {
                                            inDropdown: false,
                                            options: [
                                                'bold',
                                                'italic',
                                                'underline',
                                                'strikethrough',
                                                'monospace',
                                                'superscript',
                                                'subscript'
                                            ],
                                        },
                                        blockType: {
                                            inDropdown: true,
                                            options: [
                                                'Normal',
                                                'H1',
                                                'H2',
                                                'H3',
                                                'H4',
                                                'H5',
                                                'H6',
                                                'Blockquote',
                                                'Code'
                                            ],
                                        },
                                        fontSize: {
                                            options: [8, 9, 10, 11, 12, 14, 16, 18, 24, 30, 36, 48, 60, 72],
                                            className: undefined,
                                            component: undefined,
                                            dropdownClassName: undefined,
                                        },
                                        fontFamily: {
                                            options: [
                                                'Arial',
                                                'Georgia',
                                                'Impact',
                                                'Tahoma',
                                                'Times New Roman',
                                                'Verdana',
                                                'Cairo',
                                                'Tajawal',
                                                'Arial Arabic',
                                                'Simplified Arabic'
                                            ],
                                            className: undefined,
                                            component: undefined,
                                            dropdownClassName: undefined,
                                        },
                                        list: {
                                            inDropdown: false,
                                            options: ['unordered', 'ordered', 'indent', 'outdent'],
                                        },
                                        textAlign: {
                                            inDropdown: false,
                                            options: ['left', 'center', 'right', 'justify'],
                                        },
                                        colorPicker: {
                                            colors: [
                                                'rgb(97,189,109)',
                                                'rgb(26,188,156)',
                                                'rgb(84,172,210)',
                                                'rgb(44,130,201)',
                                                'rgb(147,101,184)',
                                                'rgb(71,85,119)',
                                                'rgb(204,204,204)',
                                                'rgb(65,168,95)',
                                                'rgb(0,168,133)',
                                                'rgb(61,142,185)',
                                                'rgb(41,105,176)',
                                                'rgb(85,57,130)',
                                                'rgb(40,50,78)',
                                                'rgb(0,0,0)',
                                                'rgb(247,218,100)',
                                                'rgb(251,160,38)',
                                                'rgb(235,107,86)',
                                                'rgb(226,80,65)',
                                                'rgb(163,143,132)',
                                                'rgb(239,239,239)',
                                                'rgb(255,255,255)',
                                                'rgb(250,197,28)',
                                                'rgb(243,121,52)',
                                                'rgb(209,72,65)',
                                                'rgb(184,49,47)',
                                                'rgb(124,112,107)',
                                                'rgb(209,213,216)'
                                            ],
                                        },
                                        link: {
                                            inDropdown: false,
                                            showOpenOptionOnHover: true,
                                            defaultTargetOption: '_self',
                                            options: ['link', 'unlink'],
                                        },
                                        emoji: {
                                            className: undefined,
                                            component: undefined,
                                            popupClassName: undefined,
                                            emojis: [
                                                '😀', '😁', '😂', '😃', '😉', '😋', '😎', '😍',
                                                '😘', '😗', '😙', '😚', '😇', '😐', '😶', '😏',
                                                '😣', '😥', '😮', '😯', '😪', '😫', '😴', '😌',
                                                '😛', '😜', '😝', '😒', '😓', '😔', '😕', '😲',
                                                '😷', '😖', '😞', '😟', '😤', '😢', '😭', '😦',
                                                '😧', '😨', '😬', '😰', '😱', '😳', '😵', '😡',
                                                '😠', '👹', '👺', '💀', '👻', '👽', '🤖', '💩',
                                                '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿',
                                                '😾', '🙈', '🙉', '🙊', '👦', '👧', '👨', '👩',
                                                '👴', '👵', '👶', '👼', '👮', '💂', '👷', '👸',
                                                '🎅', '👰', '👱', '👲', '👳', '👺', '👹', '👿',
                                                '👽', '💀', '💪', '👈', '👉', '☝️', '👆', '👇',
                                                '✌️', '✋', '👌', '👍', '👎', '✊', '👊', '👋',
                                                '👏', '👐', '✍️', '💅', '👂', '👃', '👣', '👀',
                                                '👅', '👄', '👶', '👧', '👦', '👩', '👨', '👵',
                                                '👴', '👲', '👳', '👷', '👮', '👼', '👸', '🎅',
                                                '👰', '👱', '🙍', '🙎', '🙅', '🙆', '💁', '🙋',
                                                '🙇', '🙌', '🙏', '👤', '👥', '🚶', '🏃', '👯',
                                                '💃', '👫', '👬', '👭', '💏', '💑', '👪', '💋',
                                                '💌', '💐', '💘', '💝', '💖', '💗', '💓', '💞',
                                                '💕', '💟', '💔', '💛', '💚', '💙', '💜', '💤',
                                                '💢', '💣', '💥', '💦', '💨', '💫', '💬', '💭',
                                                '👓', '👔', '👕', '👖', '👗', '👘', '👙', '👚',
                                                '👛', '👜', '👝', '🎒', '👞', '👟', '👠', '👡',
                                                '👢', '👑', '👒', '🎩', '🎓', '💄', '💍', '🌂'
                                            ],
                                        },
                                        image: {
                                            uploadCallback: uploadImageCallBack,
                                            alt: { present: true, mandatory: false },
                                            defaultSize: {
                                                height: 'auto',
                                                width: 'auto',
                                            },
                                            previewImage: true,
                                            inputAccept: 'image/gif,image/jpeg,image/jpg,image/png,image/svg',
                                        },
                                        embedded: {
                                            className: undefined,
                                            component: undefined,
                                            popupClassName: undefined,
                                            embedCallback: undefined,
                                            defaultSize: {
                                                height: 'auto',
                                                width: 'auto',
                                            },
                                        },
                                        remove: { className: undefined, component: undefined },
                                        history: {
                                            inDropdown: false,
                                            options: ['undo', 'redo'],
                                        },
                                    }}
                                    localization={{
                                        locale: 'ar',
                                    }}
                                    editorStyle={{
                                        minHeight: '400px',
                                        direction: 'rtl',
                                        textAlign: 'right',
                                        padding: '10px',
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
                                {loading || formik.isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />}
                                تحديث الصفحة
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UpdateFixedPage;