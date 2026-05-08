'use client'
import { FaFacebookF, FaTwitter, FaWhatsapp, FaTimes } from 'react-icons/fa'
import { IoCopyOutline } from 'react-icons/io5'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

export default function ShareModal({ isOpen, onClose, shareUrl }) {
    const [copied, setCopied] = useState(false);
    if (!isOpen) return null

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            alert('فشل في نسخ الرابط. الرجاء المحاولة مرة أخرى.');
        }
    };
    const handleOverlayClick = () => {
        onClose()
    }

    const handleModalClick = (e) => {
        e.stopPropagation()
    }

    // Button style for circular icon buttons
    const circleBtnClasses = `
        flex justify-center items-center
        w-12 h-12 rounded-full
        hover:brightness-90
        cursor-pointer
        shadow-md
        bg-white
    `

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
                    onClick={handleOverlayClick}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        className="bg-white p-6 rounded-lg w-full max-w-sm relative"
                        onClick={handleModalClick}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-5 right-3 text-gray-600 hover:text-red-500"
                            aria-label="إغلاق النافذة"
                        >
                            <FaTimes size={20} />
                        </button>

                        <h3 className="text-lg font-semibold mb-6 text-light-800 text-center">
                            شارك هذا المنتج
                        </h3>

                        <div className="flex justify-center gap-6">
                            <motion.button
                                className={`${circleBtnClasses} text-blue-600`}
                                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank')}
                                whileHover={{ scale: 1.2 }}
                                whileTap={{ scale: 0.95 }}
                                aria-label="مشاركت على فيسبوك"
                            >
                                <FaFacebookF />
                            </motion.button>

                            <motion.button
                                className={`${circleBtnClasses} text-success-500`}
                                onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(shareUrl)}`, '_blank')}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                aria-label="مشاركت على واتساب"
                            >
                                <FaWhatsapp />
                            </motion.button>

                            <motion.button
                                className={`${circleBtnClasses} text-sky-400`}
                                onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`, '_blank')}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                aria-label="مشاركت على تويتر"
                            >
                                <FaTwitter />
                            </motion.button>

                            {/* <motion.button
                                className={`${circleBtnClasses} text-light-800 border border-light-300`}
                                onClick={handleCopy}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                aria-label="Copy link"
                            >
                                <IoCopyOutline />
                            </motion.button> */}
                        </div>
                        <motion.button
                            className={`flex rounded-4xl hover:brightness-90 cursor-pointer shadow-md items-center justify-center gap-2 px-8 w-52 py-2 text-light-800 m-auto mt-3 border border-light-300 bg-white ${copied ? 'text-success-700' : ''}`}
                            onClick={handleCopy}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.95 }}
                            aria-label="نسخ الرابط"
                        >
                            <IoCopyOutline />
                            {copied ? 'تم النسخ!' : 'نسخ الرابط'}
                        </motion.button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
