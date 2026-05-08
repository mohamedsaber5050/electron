// src/components/WishlistShare.jsx
import { useState } from 'react';
import { FaShare, FaTimes, FaLink, FaFacebook, FaTwitter, FaWhatsapp, FaEnvelope } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
const WishlistShare = ({ wishlistId }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    const shareUrl = `${window.location.origin}/wishlist/${wishlistId}`;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const shareOnSocial = (platform) => {
        let url = '';

        switch (platform) {
            case 'facebook':
                url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
                break;
            case 'twitter':
                url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`;
                break;
            case 'whatsapp':
                url = `https://wa.me/?text=${encodeURIComponent(`شاهد قائمة رغباتي: ${shareUrl}`)}`;
                break;
            case 'email':
                url = `mailto:?subject=قائمة رغباتي&body=شاهد قائمة رغباتي: ${shareUrl}`;
                break;
            default:
                return;
        }

        window.open(url, '_blank');
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
                <FaShare />
                مشاركة القائمة
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setIsOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-lg w-full max-w-md p-6 relative"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-4 left-4 text-gray-500 hover:text-gray-700"
                            >
                                <FaTimes size={20} />
                            </button>

                            <h3 className="text-xl font-bold mb-6 text-center">مشاركة قائمة الرغبات</h3>

                            <div className="mb-6">
                                <div className="flex items-center border rounded-lg overflow-hidden">
                                    <input
                                        type="text"
                                        value={shareUrl}
                                        readOnly
                                        className="flex-1 px-4 py-2 outline-none"
                                    />
                                    <button
                                        onClick={handleCopyLink}
                                        className="bg-gray-100 hover:bg-gray-200 px-4 py-2 flex items-center"
                                    >
                                        <FaLink className="mr-2" />
                                        {copied ? 'تم النسخ!' : 'نسخ الرابط'}
                                    </button>
                                </div>
                            </div>

                            <div className="flex justify-center gap-4">
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => shareOnSocial('facebook')}
                                    className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center"
                                >
                                    <FaFacebook size={20} />
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => shareOnSocial('twitter')}
                                    className="w-12 h-12 rounded-full bg-sky-500 text-white flex items-center justify-center"
                                >
                                    <FaTwitter size={20} />
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => shareOnSocial('whatsapp')}
                                    className="w-12 h-12 rounded-full bg-green-500 text-white flex items-center justify-center"
                                >
                                    <FaWhatsapp size={20} />
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => shareOnSocial('email')}
                                    className="w-12 h-12 rounded-full bg-gray-600 text-white flex items-center justify-center"
                                >
                                    <FaEnvelope size={20} />
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default WishlistShare;