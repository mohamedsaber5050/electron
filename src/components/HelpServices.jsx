import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getHelpServicesDataAsync } from '../store/slices/helpServicesSlice';
import noImage from "./../assets/no-image.png"
import { Link } from 'react-router-dom';
const HelpServices = () => {
    const dispatch = useDispatch();
    const { helpServices, loading } = useSelector(state => state.helpService);
    useEffect(() => {
        dispatch(getHelpServicesDataAsync());
    }, [dispatch]);

    // Show loading state or fallback content if data isn't available yet
    if (loading) {
        return (
            <section className='py-10'>
                {/* <h3 className='text-2xl md:text-3xl font-semibold text-light-900 mb-10'>خدمات لمساعدتك في التسوق</h3> */}
                <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
                    {[1, 2, 3].map((item) => (
                        <div key={item} className='help_item bg-light-200 rounded-md flex flex-col justify-between'>
                            <div className='text py-10 px-6'>
                                <div className="h-8 bg-gray-300 rounded mb-4 animate-pulse"></div>
                                <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
                                <div className="h-4 bg-gray-300 rounded mt-2 animate-pulse"></div>
                            </div>
                            <div className='image overflow-hidden rounded-b-lg'>
                                <div className="w-full h-48 bg-gray-300 rounded-b-lg animate-pulse"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    // Use dynamic data if available, otherwise use fallback data
    const displayData = helpServices && helpServices.length > 0
        ? helpServices.map((service, index) => ({
            id: service.id,
            img: service.imageUrl ? `https://graduation-project-saif.runasp.net/${service.imageUrl}` : noImage,
            title: service.name,
            desc: service.description,
            link: service.link
        }))
        : [
            {
                id: 1,
                img: noImage,
                title: "الأسئلة الشائعة",
                desc: "اعثر على إجابات سريعة لأكثر الأسئلة شيوعًا حول خدماتنا ومنتجاتنا.",
                link: "/faq"
            },
            {
                id: 2,
                img: noImage,
                title: "عملية الدفع الإلكتروني",
                desc: "تعرّف على طرق الدفع المتاحة عبر الإنترنت وخطوات إتمام عملية الشراء بسهولة وأمان.",
                link: "/payment"
            },
            {
                id: 3,
                img: noImage,
                title: "خيارات التوصيل إلى المنزل",
                desc: "اكتشف خيارات التوصيل المتنوعة التي نقدمها لتصلك مشترياتك أينما كنت.",
                link: "/delivery"
            },
        ];

    return (
        <section className='py-10'>
            {/* <h3 className='text-2xl md:text-3xl font-semibold text-light-900 mb-10'>خدمات لمساعدتك في التسوق</h3> */}
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
                {displayData.map((item) => {
                    return (
                        <Link
                            to={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className='help_item border border-light-300 bg-light-200 rounded-md flex flex-col justify-between hover:shadow-lg transition-all duration-300'
                            key={item.id}
                        >
                            <div className='text py-10 px-6'>
                                <h3 className='font-bold text-xl md:text-2xl mb-4 leading-8'>{item.title}</h3>
                                <p className='text-sm sm:text-base'>{item.desc}</p>
                            </div>
                            <div className='image overflow-hidden rounded-b-lg'>
                                <img
                                    src={item.img}
                                    alt={item.title}
                                    className='rounded-b-lg aspect-[16/9] w-full hover:scale-110 transition duration-300'
                                    onError={(e) => {
                                        e.target.src = noImage;
                                    }}
                                />
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
};

export default HelpServices;