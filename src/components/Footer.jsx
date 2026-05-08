import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaPhone, FaEnvelope, FaMapMarkerAlt, FaTiktok, FaSnapchat, FaYoutube } from "react-icons/fa";
import { Link } from "react-router-dom";
import { getFooterDataAsync } from "../store/slices/footerSlice";
import madaImg from "./../assets/mada_mini.webp";
import visaImg from "./../assets/Visa_Inc.-Logo.wine.svg";
import masterCardImg from "./../assets/Mastercard-Logo.wine.svg";

const Footer = () => {
    const dispatch = useDispatch();
    const { data: footerData, loading } = useSelector(state => state.footer);

    // Fetch footer data when component mounts
    useEffect(() => {
        dispatch(getFooterDataAsync());
    }, [dispatch]);

    // Show loading state or empty footer if data isn't available yet
    if (loading) {
        return (
            <footer className="bg-white text-gray-800 font-noto-kufi mt-12 border-t border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
                    جاري تحميل بيانات الفوتر...
                </div>
            </footer>
        );
    }

    return (
        <footer className="bg-white text-gray-800 font-noto-kufi mt-12 border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* About Us - Conditionally rendered if enabled */}
                    {footerData?.isAboutStoreEnabled && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-primary-700">عن المتجر</h3>
                            <p className="text-gray-700 text-sm">
                                {footerData.aboutStore || "متجرنا يوفر لك أفضل المنتجات بجودة عالية وأسعار تنافسية. نسعى دائماً لتلبية احتياجات عملائنا الكرام."}
                            </p>

                            {/* Social Media Links - Conditionally rendered if any are enabled */}
                            {(footerData.isFacebookEnabled || footerData.isTwitterEnabled ||
                                footerData.isInstagramEnabled || footerData.isSnapchatEnabled ||
                                footerData.isTikTokEnabled || footerData.isYouTubeEnabled) && (
                                    <div className="flex gap-4 items-center">
                                        {footerData.isFacebookEnabled && footerData.facebookLink && (
                                            <a target="_blank" href={footerData.facebookLink} className="text-gray-600 hover:text-primary-700 transition-colors duration-200">
                                                <FaFacebook className="h-5 w-5" />
                                                <span className="sr-only">Facebook</span>
                                            </a>
                                        )}
                                        {footerData.isTwitterEnabled && footerData.twitterLink && (
                                            <a target="_blank" href={footerData.twitterLink} className="text-gray-600 hover:text-primary-700 transition-colors duration-200">
                                                <FaTwitter className="h-5 w-5" />
                                                <span className="sr-only">Twitter</span>
                                            </a>
                                        )}
                                        {footerData.isInstagramEnabled && footerData.instagramLink && (
                                            <a target="_blank" href={footerData.instagramLink} className="text-gray-600 hover:text-primary-700 transition-colors duration-200">
                                                <FaInstagram className="h-5 w-5" />
                                                <span className="sr-only">Instagram</span>
                                            </a>
                                        )}
                                        {footerData.isSnapchatEnabled && footerData.snapchatLink && (
                                            <a target="_blank" href={footerData.snapchatLink} className="text-gray-600 hover:text-primary-700 transition-colors duration-200">
                                                <FaSnapchat className="h-5 w-5" />
                                                <span className="sr-only">Snapchat</span>
                                            </a>
                                        )}
                                        {footerData.isTikTokEnabled && footerData.tikTokLink && (
                                            <a target="_blank" href={footerData.tikTokLink} className="text-gray-600 hover:text-primary-700 transition-colors duration-200">
                                                <FaTiktok className="h-5 w-5" />
                                                <span className="sr-only">TikTok</span>
                                            </a>
                                        )}
                                        {footerData.isYouTubeEnabled && footerData.youTubeLink && (
                                            <a target="_blank" href={footerData.youTubeLink} className="text-gray-600 hover:text-primary-700 transition-colors duration-200">
                                                <FaYoutube className="h-5 w-5" />
                                                <span className="sr-only">YouTube</span>
                                            </a>
                                        )}
                                    </div>
                                )}

                            {/* Tax Number - Conditionally rendered if enabled */}
                            {footerData?.isTaxNumberEnabled && footerData?.taxNumber && (
                                <div className="text-sm flex flex-col gap-3 items-start justify-center mt-5">
                                    <span className="font-bold text-gray-700">الرقم الضريبي</span>
                                    <span className="text-gray-700 font-semibold tracking-wider">
                                        {footerData.taxNumber}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Quick Links */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-primary-700">روابط سريعة</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/" className="text-gray-700 hover:text-primary-700 transition-colors duration-200">الرئيسية</Link>
                            </li>
                            <li>
                                <Link to="/about" className="text-gray-700 hover:text-primary-700 transition-colors duration-200">من نحن</Link>
                            </li>
                            <li>
                                <Link to="/shop" className="text-gray-700 hover:text-primary-700 transition-colors duration-200">المنتجات</Link>
                            </li>
                            <li>
                                <Link to="/offers" className="text-gray-700 hover:text-primary-700 transition-colors duration-200">العروض</Link>
                            </li>
                            <li>
                                <Link to="/contact" className="text-gray-700 hover:text-primary-700 transition-colors duration-200">تواصل معنا</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info - Conditionally rendered if any contact info is enabled */}
                    {(footerData?.isLocationEnabled || footerData?.isAddressEnabled ||
                        footerData?.isPhoneEnabled || footerData?.isEmailEnabled) && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-primary-700">تواصل معنا</h3>
                                <div className="space-y-3 text-sm">
                                    {footerData.isLocationEnabled && footerData.locationLink && (
                                        <div className="flex gap-2 items-start">
                                            <FaMapMarkerAlt className="mt-1 text-primary-700" />
                                            <a
                                                href={footerData.locationLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-gray-700 hover:text-primary-700 transition-colors duration-200"
                                            >
                                                اضغط هنا للوصول إلى موقعنا
                                            </a>
                                        </div>
                                    )}
                                    {footerData.isAddressEnabled && footerData.address && (
                                        <div className="flex gap-2 items-start">
                                            <FaMapMarkerAlt className="mt-1 text-primary-700" />
                                            <p className="text-gray-700">{footerData.address}</p>
                                        </div>
                                    )}
                                    {footerData.isPhoneEnabled && footerData.phoneNumber && (
                                        <div className="flex gap-2 items-center">
                                            <FaPhone className="text-primary-700" />
                                            <a href={`tel:${footerData.phoneNumber}`} className="text-gray-700 hover:text-primary-700 transition-colors duration-200" dir="ltr">
                                                {footerData.phoneNumber}
                                            </a>
                                        </div>
                                    )}
                                    {footerData.isEmailEnabled && footerData.email && (
                                        <div className="flex gap-2 items-center">
                                            <FaEnvelope className="text-primary-700" />
                                            <a href={`mailto:${footerData.email}`} className="text-gray-700 hover:text-primary-700 transition-colors duration-200">
                                                {footerData.email}
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                </div>

                {/* Payment Methods */}
                <div className="mt-12 pt-8 border-t border-gray-300">
                    <h4 className="text-center text-sm font-medium mb-4 text-gray-700">طرق الدفع المتاحة</h4>
                    <div className="flex justify-center gap-6">
                        <img src={visaImg} alt="Visa" className="h-6" />
                        <img src={masterCardImg} alt="Mastercard" className="h-6" />
                        <img src={madaImg} alt="Mada" className="h-6" />
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-8 text-center text-xs text-gray-600">
                    <p>© {new Date().getFullYear()} جميع الحقوق محفوظة ل الكترون.</p>
                    <div className="mt-2 flex justify-center gap-4">
                        <Link to="/terms-conditions" className="text-gray-600 hover:text-primary-700 transition-colors duration-200">شروط الاستخدام</Link>
                        <Link to="/privacy-policy" className="text-gray-600 hover:text-primary-700 transition-colors duration-200">سياسة الخصوصية</Link>
                        <Link to="/returns-policy" className="text-gray-600 hover:text-primary-700 transition-colors duration-200">سياسة الإرجاع</Link>
                        <Link to="/delivery-policy" className="text-gray-600 hover:text-primary-700 transition-colors duration-200">سياسة التوصيل</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;