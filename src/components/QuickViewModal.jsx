import { FaHeart, FaStar, FaTimes, FaShoppingCart, FaRegHeart, FaExclamationTriangle } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import DefaultProductImage from "../assets/no-image.png";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { useState } from "react";
import { addToFavorites, removeFromFavorites } from "../store/slices/favoriteSlice";
import { addToCart, removeFromCart } from "../store/slices/cartSlice";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { renderPrice } from "../utils/renderPrice";
import { LazyLoadImage } from "react-lazy-load-image-component";

const QuickViewModal = ({ product, isOpen, onClose, isWishListed, isInCart }) => {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const [quantity, setQuantity] = useState(1);
    const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
    const [isCartLoading, setIsCartLoading] = useState(false);
    const [actionError, setActionError] = useState("");

    const isOutOfStock = product.stockQuantity === 0;

    const handleToggleFavorite = async () => {
        setActionError("");
        setIsFavoriteLoading(true);

        try {
            if (!token) {
                toast.error("الرجاء تسجيل الدخول أولاً");
                return;
            }

            if (isWishListed) {
                await dispatch(removeFromFavorites({ id: product.id, token })).unwrap();
                toast.success("تمت إزالة المنتج من المفضلة");
            } else {
                await dispatch(addToFavorites({
                    body: { productId: product.id },
                    token,
                    productData: {
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        discountedPrice: product.discountedPrice,
                        imageUrl: product.imageUrl
                    }
                })).unwrap();
                toast.success("تمت إضافة المنتج إلى المفضلة");
            }
        } catch (error) {
            const errorMessage = error.message || "فشل تحديث المفضلة";
            setActionError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsFavoriteLoading(false);
        }
    };

    const handleCartAction = async () => {
        if (isOutOfStock) return;

        setActionError("");
        setIsCartLoading(true);

        try {
            if (!token) {
                toast.error("الرجاء تسجيل الدخول أولاً");
                return;
            }

            if (isInCart) {
                // Find the cart item ID (this might need adjustment based on your store structure)
                await dispatch(removeFromCart({ id: product.id, token })).unwrap();
                toast.success("تمت إزالة المنتج من السلة");
            } else {
                await dispatch(addToCart({
                    body: { productId: product.id, quantity },
                    token,
                    productData: {
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        discountedPrice: product.discountedPrice,
                        imageUrl: product.imageUrl
                    }
                })).unwrap();
                toast.success("تمت إضافة المنتج إلى السلة");
            }
        } catch (error) {
            const errorMessage = error.message || "فشل تحديث السلة";
            setActionError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsCartLoading(false);
        }
    };

    const increaseQuantity = () => {
        if (isOutOfStock) return;
        setQuantity(prev => {
            const newQuantity = prev + 1;
            return newQuantity <= (product.stockQuantity || 100) ? newQuantity : prev;
        });
    };

    const decreaseQuantity = () => {
        if (isOutOfStock) return;
        setQuantity(prev => (prev > 1 ? prev - 1 : 1));
    };

    const discountPercentage =
        product.hasDiscount && product.discountedPrice
            ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
            : 0;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.9, y: 20 }}
                        className="relative bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 end-4 text-light-500 hover:text-light-700 z-10"
                            aria-label="Close"
                        >
                            <FaTimes size={24} />
                        </button>

                        <div className="grid md:grid-cols-2 gap-8 p-6">
                            {/* Product Images */}
                            <div className="space-y-4">
                                <div className="relative pt-[100%] bg-light-100 rounded-lg overflow-hidden">
                                    <LazyLoadImage
                                        onError={(e) => {
                                            e.target.src = DefaultProductImage;
                                        }}
                                        src={
                                            product.imageUrl
                                                ? `https://graduation-project-saif.runasp.net/${product.imageUrl}`
                                                : DefaultProductImage
                                        }
                                        alt={product.name}
                                        className="absolute top-0 end-0 w-full h-full object-contain"
                                    />
                                    {/* Badges */}
                                    <div className="absolute top-3 start-3 flex flex-col gap-2">
                                        {isOutOfStock ? (
                                            <span className="bg-gray-600 text-white px-2 py-1 rounded text-sm font-bold">
                                                نفذت الكمية
                                            </span>
                                        ) : (
                                            <>
                                                {discountPercentage > 0 && (
                                                    <span className="bg-danger-500 text-white px-2 py-1 rounded text-sm">
                                                        خصم {discountPercentage}%
                                                    </span>
                                                )}
                                                {product.stockQuantity < 10 && product.stockQuantity > 0 && (
                                                    <span className="bg-amber-500 text-white px-2 py-1 rounded text-sm">
                                                        قارب على النفاذ
                                                    </span>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Product Details */}
                            <div className="space-y-4">
                                <h2 className="text-2xl font-bold text-light-800">{product.name}</h2>

                                {product.mainRating > 0 && (
                                    <div className="flex items-center">
                                        <div className="flex text-warning-400">
                                            {[...Array(5)].map((_, i) => (
                                                <FaStar
                                                    key={i}
                                                    className={
                                                        i < Math.floor(product.mainRating)
                                                            ? "fill-current"
                                                            : "text-light-300"
                                                    }
                                                />
                                            ))}
                                        </div>
                                        <span className="text-light-500 text-sm ms-1">
                                            ({product.reviewCount || 0} تقييمات)
                                        </span>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    {product.hasDiscount && product.discountedPrice !== null ? (
                                        <>
                                            <span className="text-2xl font-bold text-light-800">
                                                {renderPrice(product.discountedPrice)}
                                            </span>
                                            <span className="text-lg text-light-500 line-through ms-2">
                                                {renderPrice(product.price, "md")}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-2xl font-bold text-light-800">
                                            {renderPrice(product.price)}
                                        </span>
                                    )}
                                </div>

                                <div
                                    className="prose max-w-none text-light-600"
                                    dangerouslySetInnerHTML={{ __html: product.description }}
                                />

                                {/* Out of stock message */}
                                {isOutOfStock && (
                                    <div className="bg-gray-100 p-3 rounded-md flex items-center gap-2 text-gray-700">
                                        <FaExclamationTriangle className="text-gray-500" />
                                        <span>هذا المنتج غير متوفر حاليًا</span>
                                    </div>
                                )}

                                <div className="pt-4 space-y-4">
                                    <div className="flex items-center gap-4">
                                        <span className="font-medium">الكمية:</span>
                                        <div className={`flex items-center border rounded-md ${isOutOfStock ? 'opacity-50' : ''}`}>
                                            <button
                                                onClick={decreaseQuantity}
                                                disabled={quantity <= 1 || isOutOfStock}
                                                className={`px-3 py-1 text-lg ${quantity <= 1 || isOutOfStock ? 'text-light-300 cursor-not-allowed' : 'hover:bg-light-100'}`}
                                            >
                                                -
                                            </button>
                                            <span className="px-4 py-1 border-x w-12 text-center">
                                                {quantity}
                                            </span>
                                            <button
                                                onClick={increaseQuantity}
                                                disabled={quantity >= (product.stockQuantity || 100) || isOutOfStock}
                                                className={`px-3 py-1 text-lg ${quantity >= (product.stockQuantity || 100) || isOutOfStock ? 'text-light-300 cursor-not-allowed' : 'hover:bg-light-100'}`}
                                            >
                                                +
                                            </button>
                                        </div>
                                        <span className={`text-sm ${isOutOfStock ? 'text-gray-500' : 'text-light-500'}`}>
                                            {isOutOfStock ? "نفذت الكمية" : `${product.stockQuantity || 0} متوفر`}
                                        </span>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleCartAction}
                                            disabled={isCartLoading || isOutOfStock}
                                            className={`flex-1 py-3 rounded-md transition-colors flex items-center justify-center gap-2 
                                                ${isOutOfStock
                                                    ? 'bg-gray-400 text-white cursor-not-allowed'
                                                    : isInCart
                                                        ? "bg-danger-500 hover:bg-danger-600 text-white"
                                                        : "bg-primary-500 hover:bg-primary-600 text-white"
                                                } ${isCartLoading ? 'opacity-70' : ''}`}
                                        >
                                            {isCartLoading ? (
                                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                                            ) : isOutOfStock ? (
                                                "نفذت الكمية"
                                            ) : isInCart ? (
                                                "إزالة من السلة"
                                            ) : (
                                                <>
                                                    <FaShoppingCart />
                                                    أضف إلى السلة
                                                </>
                                            )}
                                        </button>

                                        <button
                                            onClick={handleToggleFavorite}
                                            disabled={isFavoriteLoading}
                                            className={`p-3 rounded-md transition-colors flex items-center justify-center ${isFavoriteLoading
                                                ? 'opacity-70 cursor-not-allowed'
                                                : isWishListed
                                                    ? 'bg-danger-500 text-white hover:bg-danger-600'
                                                    : 'border border-primary-500 text-primary-500 hover:bg-primary-50'
                                                }`}
                                        >
                                            {isFavoriteLoading ? (
                                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current"></div>
                                            ) : isWishListed ? (
                                                <FaHeart className="fill-current" />
                                            ) : (
                                                <FaRegHeart className="fill-current" />
                                            )}
                                        </button>
                                    </div>

                                    {actionError && (
                                        <div className="text-danger-500 text-sm text-center mt-2">
                                            {actionError}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default QuickViewModal;