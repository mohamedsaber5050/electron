import { useState, useEffect } from 'react';
import {
    FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock,
    FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaSnapchat, FaTiktok
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import Breadcrumbs from '../components/Breadcrumbs';
import { useSelector, useDispatch } from 'react-redux';
import { getAllBannersImagesAsync } from '../store/slices/bannerSlice';
import { getFooterDataAsync } from '../store/slices/footerSlice';
import Banner from '../components/Banner';
import BannerSkeleton from '../components/BannerSkeleton';
import { Helmet } from 'react-helmet';

const ContactPage = () => {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const { bannerImages, isLoading: bannerLoading } = useSelector((state) => state.banner);
    const { data: footerData } = useSelector(state => state.footer);
    const contactBanner = bannerImages?.find(banner => banner.name === 'contact') || { images: [] };

    useEffect(() => {
        dispatch(getAllBannersImagesAsync({ token }));
        dispatch(getFooterDataAsync());
    }, [token, dispatch]);

    // Prepare social links based on footer data
    const socialLinks = [
        {
            icon: <FaFacebookF />,
            color: '#3b5998',
            url: footerData?.facebookLink,
            enabled: footerData?.isFacebookEnabled,
            label: 'Facebook'
        },
        {
            icon: <FaTwitter />,
            color: '#1da1f2',
            url: footerData?.twitterLink,
            enabled: footerData?.isTwitterEnabled,
            label: 'Twitter'
        },
        {
            icon: <FaInstagram />,
            color: '#c13584',
            url: footerData?.instagramLink,
            enabled: footerData?.isInstagramEnabled,
            label: 'Instagram'
        },
        {
            icon: <FaYoutube />,
            color: '#ff0000',
            url: footerData?.youTubeLink,
            enabled: footerData?.isYouTubeEnabled,
            label: 'YouTube'
        },
        {
            icon: <FaTiktok />,
            color: '#000000',
            url: footerData?.tikTokLink,
            enabled: footerData?.isTikTokEnabled,
            label: 'TikTok'
        },
        {
            icon: <FaSnapchat />,
            color: '#fffc00',
            url: footerData?.snapchatLink,
            enabled: footerData?.isSnapchatEnabled,
            label: 'Snapchat'
        },
        {
            icon: <FaMapMarkerAlt />,
            color: '#ff0000',
            url: footerData?.locationLink,
            enabled: footerData?.isLocationEnabled && footerData?.locationLink,
            label: 'موقعنا على الخريطة'
        },
    ].filter(link => link.enabled && link.url); // Only show enabled links with URLs

    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            <Helmet>
                <title>اتصل بنا | Electron</title>
                <meta
                    name="description"
                    content="تواصل معنا عبر الهاتف أو البريد الإلكتروني أو زر موقعنا على الخريطة. نحن هنا لمساعدتك والإجابة على جميع استفساراتك."
                />
                <meta property="og:title" content="اتصل بنا - Electron" />
                <meta
                    property="og:description"
                    content="لديك استفسار أو ملاحظة؟ تواصل معنا الآن عبر الهاتف أو البريد الإلكتروني أو من خلال وسائل التواصل الاجتماعي."
                />
                <meta property="og:type" content="website" />
            </Helmet>

            {/* Breadcrumb */}
            <Breadcrumbs
                items={[
                    { label: "الرئيسية", href: "/" },
                    { label: "اتصل بنا", href: "/contact" },
                ]}
            />

            {/* Page Header */}
            <div className="text-center mb-12">
                <h1 className="text-3xl md:text-4xl font-bold text-light-800 mb-4">اتصل بنا</h1>
                <p className="text-light-600 max-w-2xl mx-auto">
                    لديك استفسار أو ملاحظة؟ نحن هنا لمساعدتك! تواصل معنا عبر النموذج أدناه أو من خلال معلومات الاتصال الخاصة بنا.
                </p>
            </div>

            {bannerLoading ? <BannerSkeleton /> : (
                contactBanner.images.length > 0 && (
                    <div className="mb-6">
                        <Banner banner={contactBanner} />
                    </div>
                )
            )}

            <div className="grid md:grid-cols-2 gap-8 mb-12">
                {/* Left Column - Contact Information */}
                <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
                    {/* Address - Conditionally rendered if enabled */}
                    {(footerData?.isAddressEnabled || footerData?.isLocationEnabled) && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                            className="flex items-start gap-4"
                        >
                            <div className="bg-blue-100 p-3 rounded-full">
                                <FaMapMarkerAlt className="text-blue-600 text-xl" />
                            </div>
                            <div>
                                <h3 className="font-bold text-light-800 mb-1">العنوان</h3>
                                {footerData?.isAddressEnabled && footerData?.address && (
                                    <p className="text-light-600">{footerData.address}</p>
                                )}
                                {footerData?.isLocationEnabled && footerData?.locationLink && (
                                    <a
                                        href={footerData.locationLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:underline block mt-1"
                                    >
                                        عرض على الخريطة
                                    </a>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Phone - Conditionally rendered if enabled */}
                    {footerData?.isPhoneEnabled && footerData?.phoneNumber && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="flex items-start gap-4"
                        >
                            <div className="bg-green-100 p-3 rounded-full">
                                <FaPhoneAlt className="text-green-600 text-xl" />
                            </div>
                            <div>
                                <h3 className="font-bold text-light-800 mb-1">الهاتف</h3>
                                <a href={`tel:${footerData.phoneNumber}`} className="text-light-600 hover:text-green-600 transition-colors">
                                    {footerData.phoneNumber}
                                </a>
                            </div>
                        </motion.div>
                    )}

                    {/* Email - Conditionally rendered if enabled */}
                    {footerData?.isEmailEnabled && footerData?.email && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="flex items-start gap-4"
                        >
                            <div className="bg-purple-100 p-3 rounded-full">
                                <FaEnvelope className="text-purple-600 text-xl" />
                            </div>
                            <div>
                                <h3 className="font-bold text-light-800 mb-1">البريد الإلكتروني</h3>
                                <a href={`mailto:${footerData.email}`} className="text-light-600 hover:text-purple-600 transition-colors">
                                    {footerData.email}
                                </a>
                            </div>
                        </motion.div>
                    )}

                    {/* Working Hours - Always shown as it's not from footer data */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="flex items-start gap-4"
                    >
                        <div className="bg-yellow-100 p-3 rounded-full">
                            <FaClock className="text-yellow-600 text-xl" />
                        </div>
                        <div>
                            <h3 className="font-bold text-light-800 mb-1">ساعات العمل</h3>
                            <p className="text-light-600">السبت - الخميس: 9:00 ص - 6:00 م</p>
                            <p className="text-light-600">مغلق الجمعة</p>
                        </div>
                    </motion.div>

                    {/* Social Media Links - Conditionally rendered if any are enabled */}
                    {socialLinks.length > 0 && (
                        <div className="pt-4">
                            <h3 className="font-bold text-light-800 mb-4 text-xl">تابعنا على وسائل التواصل</h3>
                            <div className="flex flex-wrap gap-4">
                                {socialLinks.map((social, index) => (
                                    <motion.a
                                        key={index}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl shadow-lg hover:shadow-xl transition-all"
                                        style={{ backgroundColor: social.color }}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        aria-label={social.label}
                                    >
                                        {social.icon}
                                    </motion.a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Map */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="font-bold text-light-800 mb-4 text-xl">موقعنا على الخريطة</h3>
                    <div className="mt-4">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3621.716475709399!2d46.71482527601013!3d24.6698009779465!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e2f03890d489399%3A0xba75c50e04e125b1!2z2KfZhNmF2YbYr9in2Kog2KfZhNiv2YjZitip!5e0!3m2!1sar!2ssa!4v1718900000000!5m2!1sar!2ssa"
                            width="100%"
                            height="400"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Google Maps Location"
                        ></iframe>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;