// src/components/SocialFloatButton.jsx
import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    FaShareAlt,
    FaFacebookF,
    FaTwitter,
    FaInstagram,
    FaYoutube,
    FaSnapchat,
    FaTiktok,
    FaMapMarkerAlt,
    FaWhatsapp
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { getFooterDataAsync } from '../store/slices/footerSlice';

const SocialFloatButton = () => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const { data: footerData } = useSelector(state => state.footer);

    // Fetch footer data when component mounts
    useEffect(() => {
        dispatch(getFooterDataAsync());
    }, [dispatch, token]);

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
            icon: <FaWhatsapp />,
            color: '#25d366',
            url: `https://wa.me/${footerData?.phoneNumber?.replace(/\D/g, '')}`,
            enabled: footerData?.isPhoneEnabled && footerData?.phoneNumber,
            label: 'WhatsApp'
        },
        {
            icon: <FaMapMarkerAlt />,
            color: '#ff0000',
            url: footerData?.locationLink,
            enabled: footerData?.isLocationEnabled && footerData?.locationLink,
            label: 'موقعنا على الخريطة'
        },
    ].filter(link => link.enabled && link.url); // Only show enabled links with URLs

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const handleSocialClick = (url) => {
        window.open(url, '_blank');
    };

    // Handle clicks outside the menu
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    // Don't render the button if there are no social links
    if (socialLinks.length === 0) {
        return null;
    }

    return (
        <div className="fixed bottom-6 left-6 z-40" ref={menuRef}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="flex flex-col gap-3 mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        transition={{
                            staggerChildren: 0.1,
                            when: "beforeChildren"
                        }}
                    >
                        {socialLinks.map((social, index) => (
                            <motion.button
                                key={index}
                                className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl shadow-lg"
                                style={{ backgroundColor: social.color }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => handleSocialClick(social.url)}
                                aria-label={social.label}
                            >
                                {social.icon}
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                className={`w-14 h-14 bg-primary-600 animate-pulse opacity-75 rounded-full flex items-center justify-center text-white text-xl shadow-xl transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`}
                onClick={toggleMenu}
                initial={{ y: 0 }}
                animate={{
                    // y: [0, -10, 0],
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "loop",
                    ease: "easeInOut",
                }}
                aria-label={isOpen ? "Close social menu" : "Open social menu"}
            >
                <FaShareAlt />
            </motion.button>
        </div>
    );
};

export default SocialFloatButton;