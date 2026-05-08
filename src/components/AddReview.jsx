import { useState } from 'react';
import { FaStar, FaRegStar, FaSpinner, FaTimes } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { createReviewAsync } from '../store/slices/reviewSlice';

const AddReviewModal = ({ productId, onClose, onReviewAdded }) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) {
            toast.error('يرجى تسجيل الدخول لتقديم التقييم');
            return;
        }

        if (rating === 0) {
            toast.error('الرجاء اختيار تقييم من 1 إلى 5 نجوم');
            return;
        }

        setIsSubmitting(true);

        try {
            dispatch(createReviewAsync({ token, body: { productId, rating, comment } })).then((response) => {
                toast.success('تم إرسال تقييمك بنجاح');
                setRating(0);
                setComment('');
                if (onReviewAdded) onReviewAdded();
                onClose();
            })
        } catch (error) {
            toast.error(error.message || 'حدث خطأ أثناء إرسال التقييم');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                <motion.div
                    className="bg-white rounded-xl w-full max-w-md mx-auto p-6 relative"
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 left-4 text-light-500 hover:text-light-700 text-xl"
                        aria-label="إغلاق"
                    >
                        <FaTimes />
                    </button>

                    <h3 className="text-xl font-bold text-center mb-6">أضف تقييمك</h3>

                    <form onSubmit={handleSubmit}>
                        <div className="mb-6 text-center">
                            <label className="block text-light-700 mb-3">كيف تقيم هذا المنتج؟</label>
                            <div className="flex justify-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className="text-lg sm:text-xl md:text-3xl mx-1 focus:outline-none transition-transform hover:scale-110"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        aria-label={`${star} نجوم`}
                                    >
                                        {(hoverRating || rating) >= star ? (
                                            <FaStar className="text-yellow-400" />
                                        ) : (
                                            <FaRegStar className="text-light-300" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mb-6">
                            <label htmlFor="comment" className="block text-light-700 mb-2">
                                شاركنا تجربتك مع المنتج
                            </label>
                            <textarea
                                id="comment"
                                rows={4}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                className="w-full p-3 border border-light-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="ما الذي أعجبك أو لم يعجبك في هذا المنتج؟"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg flex items-center justify-center font-medium"
                        >
                            {isSubmitting ? (
                                <>
                                    <FaSpinner className="animate-spin me-2" />
                                    جاري الإرسال...
                                </>
                            ) : (
                                'إرسال التقييم'
                            )}
                        </button>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default AddReviewModal;