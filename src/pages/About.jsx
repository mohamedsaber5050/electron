import { useEffect } from 'react';
import DOMPurify from 'dompurify';
import { Helmet } from 'react-helmet';
import { FaSpinner, FaUsers, FaLightbulb, FaHandshake, FaChartLine, FaAward, FaMapMarkerAlt, FaPhone, FaEnvelope, FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { getOneFixedPageAsync } from '../store/slices/fixedPageSlice';
import aboutImg from "./../assets/pages/about.jpg"
import { Link } from 'react-router-dom';

const AboutPage = () => {
    const dispatch = useDispatch()
    const { token } = useSelector(state => state.auth)
    const { error, isLoading, fixedPage } = useSelector(state => state.fixedPage)

    useEffect(() => {
        dispatch(getOneFixedPageAsync({ id: 3, token }))
    }, [dispatch, token]);

    // Create a function to extract text content from HTML
    const extractTextFromHTML = (html) => {
        const div = document.createElement('div');
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
    };

    // Prepare meta description
    const metaDescription = fixedPage
        ? extractTextFromHTML(fixedPage.content).substring(0, 160) + '...'
        : 'تعرف على قصة منصتنا ورسالتنا وفريق العمل الذي يقف خلف نجاحنا في Electron. نلتزم ببناء مستقبل أفضل للتجارة الإلكترونية في المنطقة.';

    // Prepare page URL
    const pageUrl = window.location.href;

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <FaSpinner className="animate-spin text-4xl text-primary-600 mb-4" />
                    <p className="text-gray-600">جارٍ تحميل محتوى الصفحة...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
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
                {/* Primary Meta Tags */}
                <title>{fixedPage.title} | Electron</title>
                <meta name="title" content={`${fixedPage.title} | Electron`} />
                <meta name="description" content={metaDescription} />
                <meta name="keywords" content="Electron, عن الشركة, منصة التجارة الإلكترونية, التسوق الإلكتروني, قيم الشركة, رؤية الشركة" />
                <meta name="author" content="Electron" />
                <meta name="robots" content="index, follow" />

                {/* Open Graph / Facebook */}
                <meta property="og:type" content="website" />
                <meta property="og:url" content={pageUrl} />
                <meta property="og:title" content={`${fixedPage.title} | Electron`} />
                <meta property="og:description" content={metaDescription} />
                <meta property="og:image" content={aboutImg} />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:locale" content="ar_SA" />
                <meta property="og:site_name" content="Electron" />

                {/* Twitter */}
                <meta property="twitter:card" content="summary_large_image" />
                <meta property="twitter:url" content={pageUrl} />
                <meta property="twitter:title" content={`${fixedPage.title} | Electron`} />
                <meta property="twitter:description" content={metaDescription} />
                <meta property="twitter:image" content={aboutImg} />

                {/* Additional Tags */}
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <meta name="theme-color" content="#f97316" />
                <link rel="canonical" href={pageUrl} />

                {/* Structured Data */}
                <script type="application/ld+json">
                    {JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "AboutPage",
                        "name": fixedPage.title,
                        "description": metaDescription,
                        "url": pageUrl,
                        "publisher": {
                            "@type": "Organization",
                            "name": "Electron",
                            "logo": {
                                "@type": "ImageObject",
                                "url": "https://graduation-project-saif.runasp.net/logo.png"
                            }
                        }
                    })}
                </script>
            </Helmet>

            {/* Hero Section */}
            <div className="relative bg-linear-to-r from-primary-600 to-primary-800 py-24">
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="container mx-auto px-4 relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
                            {fixedPage.title}
                        </h1>
                        <p className="text-xl text-white opacity-90 mb-8">
                            نلتزم ببناء مستقبل أفضل للتجارة الإلكترونية في المنطقة
                        </p>
                        <div className="flex justify-center space-x-4">
                            <Link to={`/contact`} className="px-6 py-3 bg-white text-primary-700 font-medium rounded-full hover:bg-gray-100 transition-all duration-300 shadow-lg">
                                تواصل معنا
                            </Link>
                            <Link to={`/shop`} className="px-6 py-3 bg-transparent border-2 border-white text-white font-medium rounded-full hover:bg-white/50 transition-all duration-300">
                                تصفح منتجاتنا
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Our Story */}
            <div className="py-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center mb-16">
                        <div className="inline-block bg-primary-100 text-primary-600 px-4 py-2 rounded-full mb-4">
                            قصتنا
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
                            بدايتنا ورحلتنا
                        </h2>
                        <div className="w-24 h-1 bg-primary-600 mx-auto mb-8"></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="">
                            <div className="prose prose-lg max-w-none text-gray-600 text-justify"
                                dangerouslySetInnerHTML={{ __html: sanitizedContent }}
                            />
                        </div>
                        <div className="">
                            <img src={aboutImg} alt="صفحة عن الشركة" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Values Section */}
            <div className="py-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center mb-16">
                        <div className="inline-block bg-primary-100 text-primary-600 px-4 py-2 rounded-full mb-4">
                            قيمنا
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
                            المبادئ التي تقودنا
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            نؤمن بأن نجاحنا يعتمد على التزامنا بمجموعة من القيم الأساسية التي توجه كل قرار نتخذه
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-6">
                                <FaUsers className="text-primary-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">التركيز على العميل</h3>
                            <p className="text-gray-600">
                                نضع احتياجات عملائنا في قلب كل ما نقوم به، ونسعى جاهدين لتقديم تجربة استثنائية في كل تفاعل.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                                <FaLightbulb className="text-green-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">الابتكار المستمر</h3>
                            <p className="text-gray-600">
                                نتبنى التغيير ونسعى باستمرار لتحسين خدماتنا وتقديم حلول مبتكرة تلبي تطلعات عملائنا.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                                <FaHandshake className="text-blue-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">النزاهة والشفافية</h3>
                            <p className="text-gray-600">
                                نلتزم بأعلى معايير النزاهة في جميع تعاملاتنا، ونؤمن بالشفافية كأساس للثقة المتبادلة.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-6">
                                <FaChartLine className="text-yellow-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">السعي للتميز</h3>
                            <p className="text-gray-600">
                                لا نرضى بالأقل من الأفضل، ونسعى لتحقيق التميز في كل جانب من جوانب أعمالنا.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                                <FaAward className="text-purple-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">الجودة العالية</h3>
                            <p className="text-gray-600">
                                نلتزم بتقديم منتجات وخدمات عالية الجودة تلبي وتتجاوز توقعات عملائنا.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
                                <FaUsers className="text-red-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-4">العمل الجماعي</h3>
                            <p className="text-gray-600">
                                نؤمن بقوة العمل الجماعي ونخلق بيئة تعاونية حيث يزدهر الجميع ويساهمون بأفضل ما لديهم.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutPage;