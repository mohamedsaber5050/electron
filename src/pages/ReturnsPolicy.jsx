import { useEffect } from 'react';
import DOMPurify from 'dompurify';
import { Helmet } from 'react-helmet';
import { FaSpinner } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { getOneFixedPageAsync } from '../store/slices/fixedPageSlice';
import returnsImg from "./../assets/pages/returns.jpg"; // Make sure to add this image to your assets
import { Link } from 'react-router-dom';

const ReturnsPolicyPage = () => {
    const dispatch = useDispatch()
    const { token } = useSelector(state => state.auth)
    const { error, isLoading, fixedPage } = useSelector(state => state.fixedPage)

    useEffect(() => {
        dispatch(getOneFixedPageAsync({ id: 2, token }))
    }, [dispatch, token]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center">
                    <FaSpinner className="animate-spin text-4xl text-primary-600 mb-4" />
                    <p className="text-gray-600">جارٍ تحميل سياسة الإرجاع والاستبدال...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="max-w-md p-8 bg-white rounded-xl shadow-lg text-center">
                    <div className="mb-6">
                        <div className="bg-red-100 text-red-600 rounded-full p-4 inline-block">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">حدث خطأ أثناء التحميل</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        className="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-lg font-medium"
                        onClick={() => window.location.reload()}
                    >
                        حاول مرة أخرى
                    </button>
                </div>
            </div>
        );
    }

    if (!fixedPage) {
        return null;
    }

    // Sanitize HTML content to prevent XSS attacks
    const sanitizedContent = DOMPurify.sanitize(fixedPage.content);

    return (
        <div className="min-h-screen">
            <Helmet>
                <title>
                    {fixedPage?.title
                        ? `${fixedPage.title} | Electron`
                        : "سياسة الإرجاع والاستبدال | Electron"}
                </title>
                <meta
                    name="description"
                    content="سياسة الإرجاع والاستبدال الشاملة لمنتجات الكترون"
                />
                <meta property="og:title" content="سياسة الإرجاع والاستبدال - Electron" />
                <meta
                    property="og:description"
                    content="اطّلع على شروط وسياسات الإرجاع والاستبدال في الكترون ضمان استرداد الأموال واستبدال المنتجات بكل سهولة."
                />
                <meta property="og:type" content="article" />
            </Helmet>


            {/* Hero Section - Similar to About Page */}
            <div className="relative bg-gradient-to-r from-primary-600 to-primary-800 py-24">
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="container mx-auto px-4 relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
                            {fixedPage.title}
                        </h1>
                        <p className="text-xl text-white opacity-90 mb-8">
                            ضمان استرداد أموالك واستبدال منتجاتك بكل سهولة ومرونة
                        </p>
                        <div className="flex justify-center space-x-4">
                            <Link to={'/contact'} className="px-6 py-3 bg-white text-primary-700 font-medium rounded-full hover:bg-gray-100 transition-all duration-300 shadow-lg">
                                تواصل مع الدعم
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Policy Content Section - Similar to About Page */}
            <div className="py-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center mb-16">
                        <div className="inline-block bg-primary-100 text-primary-600 px-4 py-2 rounded-full mb-4">
                            سياساتنا
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
                            شروط الإرجاع والاستبدال
                        </h2>
                        <div className="w-24 h-1 bg-primary-600 mx-auto mb-8"></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="">
                            <div className="prose prose-lg max-w-none text-gray-600 text-justify"
                                dangerouslySetInnerHTML={{ __html: sanitizedContent }}
                            />
                        </div>
                        <div className="order-first md:order-last">
                            <img
                                src={returnsImg}
                                alt="سياسة الإرجاع"
                                className="w-full h-auto"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReturnsPolicyPage;