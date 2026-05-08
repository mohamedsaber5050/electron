import { Link } from "react-router-dom";
import { FaHeart, FaStar, FaRegHeart, FaEye, FaCartPlus, FaCheck } from "react-icons/fa";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import QuickViewModal from "./QuickViewModal";
import DefaultProductImage from "../assets/no-image.png";
import { addToFavorites, removeFromFavorites } from "../store/slices/favoriteSlice";
import { addToCart, removeFromCart } from "../store/slices/cartSlice";
import { renderPrice } from "../utils/renderPrice";
import { LazyLoadImage } from "react-lazy-load-image-component";

const ProductCard = ({ product, view = "grid", userFavorites = [], cartProducts = [] }) => {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [actionError, setActionError] = useState("");
    const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
    const [isCartLoading, setIsCartLoading] = useState(false);

    const isWishListed = userFavorites?.some(fav => fav.productId === product.id);
    const inCart = cartProducts?.some(item => item.productId === product.id);
    const isOutOfStock = product.stockQuantity === 0;

    const discountPercentage = product.hasDiscount && product.discountedPrice
        ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
        : 0;

    const handleToggleFavorite = async () => {
        setActionError("");
        setIsFavoriteLoading(true);

        try {
            if (!token) {
                setActionError("الرجاء تسجيل الدخول أولاً");
                return;
            }

            if (isWishListed) {
                await dispatch(removeFromFavorites({ id: product.id, token })).unwrap();
            } else {
                await dispatch(addToFavorites({
                    body: { productId: product.id },
                    token,
                    productData: {
                        name: product.name,
                        price: product.price,
                        discountedPrice: product.discountedPrice,
                        imageUrl: product.imageUrl
                    }
                })).unwrap();
            }
        } catch (error) {
            setActionError("فشل تحديث المفضلة");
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
                setActionError("الرجاء تسجيل الدخول أولاً");
                return;
            }

            if (inCart) {
                await dispatch(removeFromCart({ id: product.id, token })).unwrap();
            } else {
                await dispatch(addToCart({
                    body: { productId: product.id, quantity: 1 },
                    token,
                    productData: {
                        name: product.name,
                        price: product.price,
                        discountedPrice: product.discountedPrice,
                        imageUrl: product.imageUrl
                    }
                })).unwrap();
            }
        } catch (error) {
            setActionError("فشل تحديث السلة");
        } finally {
            setIsCartLoading(false);
        }
    };

    // Grid View Component
    const GridView = () => (
        <div className="bg-white relative rounded-lg overflow-hidden border border-light-300 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
            {/* Product Badges */}
            <div className="absolute top-3 left-3 z-10 flex gap-2">
                {isOutOfStock ? (
                    <span className="bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded">
                        نفذت الكمية
                    </span>
                ) : (
                    <>
                        {discountPercentage > 0 && (
                            <span className="bg-danger-500 text-white text-xs font-bold px-2 py-1 rounded">
                                {discountPercentage}% خصم
                            </span>
                        )}
                        {product.stockQuantity < 10 && product.stockQuantity > 0 && (
                            <span className="bg-warning-500 text-white text-xs font-bold px-2 py-1 rounded">
                                قارب على النفاذ
                            </span>
                        )}
                    </>
                )}
            </div>

            {/* Product Image */}
            <Link
                to={`/product/${product.id}`}
                className="block relative pt-[90%] bg-light-50"
                aria-label={`View details for ${product.name}`}
            >
                <LazyLoadImage
                    onError={(e) => {
                        e.target.src = DefaultProductImage;
                    }}
                    src={`https://graduation-project-saif.runasp.net/${product.imageUrl}`}
                    alt={product.name}
                    className="absolute top-0 left-0 w-full h-full object-contain p-4 transition-transform duration-300 hover:scale-105 aspect-square"
                    loading="lazy"
                />
                {/* Hidden text for screen readers */}
                <span className="sr-only">
                    View product details for {product.name}
                </span>
            </Link>

            {/* Product Details */}
            <div className="p-3 flex flex-col flex-grow">
                <div className="mb-2">
                    <h3 className="font-medium text-light-800 hover:text-primary-500 transition-colors line-clamp-2 h-12">
                        <Link
                            to={`/product/${product.id}`}
                            className="block"
                            aria-label={`View details for ${product.name}`}
                        >
                            {product.name}
                        </Link>
                    </h3>

                    {product.brand && (
                        <span className="inline-block mt-1 text-xs text-light-600 bg-light-100 px-2 py-0.5 rounded">
                            {product.brand}
                        </span>
                    )}
                </div>

                {/* Rating */}
                <div className="flex items-center mt-1">
                    <div className="flex text-warning-400">
                        {[...Array(5)].map((_, i) => (
                            <FaStar
                                key={i}
                                className={`w-3 h-3 ${i < Math.floor(product.mainRating) ? 'fill-current' : 'text-light-300'}`}
                            />
                        ))}
                    </div>
                    <span className="text-light-600 text-xs mr-1">({product.reviewCount || 0})</span>
                </div>

                {/* Price */}
                <div className="mt-3 mb-2">
                    {product.hasDiscount ? (
                        <div className="flex flex-col">
                            <div className="flex items-baseline gap-2">
                                <span className="font-bold text-primary-600 text-lg">
                                    {renderPrice(product.discountedPrice)}
                                </span>
                                <span className="text-light-600 text-sm line-through">
                                    {renderPrice(product.price, "sm")}
                                </span>
                            </div>
                            {discountPercentage > 0 && (
                                <span className="text-danger-500 text-xs mt-0.5">
                                    وفر {discountPercentage}%
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="font-bold text-primary-600 text-lg">
                            {renderPrice(product.price)}
                        </span>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="mt-auto pt-2 border-t border-light-100">
                    <div className="flex justify-between gap-1">
                        {/* Quick View Button */}
                        <button
                            onClick={() => setIsQuickViewOpen(true)}
                            className="p-2 rounded-md transition-colors duration-200
                                bg-light-50 text-light-600 hover:text-primary-500 hover:bg-light-100 flex items-center justify-center flex-1"
                            aria-label="Quick view"
                        >
                            <FaEye className="w-4 h-4" />
                        </button>

                        {/* Cart Button */}
                        <button
                            onClick={handleCartAction}
                            disabled={isCartLoading || isFavoriteLoading || product.stockQuantity === 0}
                            className={`p-2 rounded-md transition-colors duration-200 flex items-center justify-center flex-1
                            ${inCart ? 'bg-success-50 text-success-600 hover:bg-success-100'
                                    : product.stockQuantity === 0
                                        ? 'bg-light-50 text-light-400 cursor-not-allowed' // Disabled style
                                        : 'bg-light-50 text-light-600 hover:text-success-500 hover:bg-light-100'
                                }`}
                            aria-label={
                                product.stockQuantity === 0
                                    ? "Out of stock"
                                    : inCart ? "Remove from cart" : "Add to cart"
                            }
                        >
                            {isCartLoading ? (
                                <div className="w-4 h-4 border-t-2 border-success-500 rounded-full animate-spin"></div>
                            ) : inCart ? (
                                <FaCheck className="w-4 h-4" />
                            ) : product.stockQuantity === 0 ? (
                                <FaCartPlus className="w-4 h-4 opacity-50" /> // Optional: Reduce opacity for disabled state
                            ) : (
                                <FaCartPlus className="w-4 h-4" />
                            )}
                        </button>

                        {/* Wishlist Button */}
                        <button
                            onClick={handleToggleFavorite}
                            disabled={isFavoriteLoading}
                            className={`p-2 rounded-md transition-colors duration-200 flex items-center justify-center flex-1
                                ${isWishListed
                                    ? 'bg-danger-50 text-danger-600 hover:bg-danger-100'
                                    : 'bg-light-50 text-light-600 hover:text-danger-500 hover:bg-light-100'
                                }`}
                            aria-label={isWishListed ? "Remove from wishlist" : "Add to wishlist"}
                        >
                            {isFavoriteLoading ? (
                                <div className="w-4 h-4 border-t-2 border-danger-500 rounded-full animate-spin"></div>
                            ) : isWishListed ? (
                                <FaHeart className="w-4 h-4" />
                            ) : (
                                <FaRegHeart className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    {/* Action error message */}
                    {actionError && (
                        <div className="mt-2 text-center">
                            <span className="text-danger-500 text-xs">
                                {actionError}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    // List View Component
    const ListView = () => (
        <div className="bg-white rounded-lg overflow-hidden border border-light-300 hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row">
            {/* Image Section */}
            <div className="relative w-full sm:w-1/3 flex-shrink-0">
                <div className="absolute top-3 left-3 z-10 flex gap-2">
                    {isOutOfStock ? (
                        <span className="bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded">
                            نفذت الكمية
                        </span>
                    ) : (<>
                        {discountPercentage > 0 && (
                            <span className="bg-danger-500 text-white text-xs font-bold px-2 py-1 rounded">
                                {discountPercentage}% خصم
                            </span>
                        )}
                        {product.stockQuantity < 10 && product.stockQuantity > 0 && (
                            <span className="bg-warning-500 text-white text-xs font-bold px-2 py-1 rounded">
                                على وشك النفاذ
                            </span>
                        )}
                    </>
                    )}
                </div>

                <Link
                    to={`/product/${product.id}`}
                    className="block h-full bg-light-50 sm:border-e sm:border-light-300 sm:rounded-s-md"
                    aria-label={`View details for ${product.name}`}
                >
                    <LazyLoadImage
                        onError={(e) => {
                            e.target.src = DefaultProductImage;
                        }}
                        src={`https://graduation-project-saif.runasp.net/${product.imageUrl}`}
                        alt={product.name}
                        className="w-full h-48 sm:h-64 object-contain p-4"
                        loading="lazy"
                    />
                    {/* Hidden text for screen readers */}
                    <span className="sr-only">
                        View product details for {product.name}
                    </span>
                </Link>
            </div>

            {/* Details Section */}
            <div className="flex-1 p-4 flex flex-col">
                <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                        <h3 className="font-medium text-light-800 hover:text-primary-500 transition-colors">
                            <Link
                                to={`/product/${product.id}`}
                                aria-label={`View details for ${product.name}`}
                            >
                                {product.name}
                            </Link>
                        </h3>

                        {product.brand && (
                            <span className="text-xs text-light-600 bg-light-100 px-2 py-0.5 rounded self-start">
                                {product.brand}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center mt-2">
                        <div className="flex text-warning-400">
                            {[...Array(5)].map((_, i) => (
                                <FaStar
                                    key={i}
                                    className={`w-3 h-3 ${i < Math.floor(product.mainRating) ? 'fill-current' : 'text-light-300'}`}
                                />
                            ))}
                        </div>
                        <span className="text-light-600 text-xs mr-1">({product.reviewCount || 0})</span>
                    </div>

                    <div className="mt-3 mb-4">
                        {product.hasDiscount && product.discountedPrice !== null ? (
                            <div className="flex flex-col">
                                <div className="flex items-baseline gap-3">
                                    <span className="text-lg font-bold text-light-800">
                                        {renderPrice(product.discountedPrice)}
                                    </span>
                                    <span className="text-sm text-light-600 line-through">
                                        {renderPrice(product.price, "sm")}
                                    </span>
                                </div>
                                {discountPercentage > 0 && (
                                    <span className="text-danger-500 text-xs mt-1">
                                        وفر {discountPercentage}%
                                    </span>
                                )}
                            </div>
                        ) : (
                            <span className="text-lg font-bold text-light-800">
                                {renderPrice(product.price)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between gap-2 mt-auto">
                    <button
                        onClick={() => setIsQuickViewOpen(true)}
                        className="p-2 rounded-md transition-colors duration-200 flex items-center justify-center flex-1
                            bg-light-50 text-light-600 hover:text-primary-500 hover:bg-light-100"
                        aria-label="Quick view"
                    >
                        <FaEye className="w-4 h-4" />
                    </button>

                    <button
                        onClick={handleToggleFavorite}
                        disabled={isFavoriteLoading}
                        className={`p-2 rounded-md transition-colors duration-200 flex items-center justify-center flex-1 ${isWishListed
                            ? 'bg-danger-50 text-danger-600 hover:bg-danger-100'
                            : 'bg-light-50 text-light-600 hover:text-danger-500 hover:bg-light-100'
                            }`}
                        aria-label={isWishListed ? "Remove from wishlist" : "Add to wishlist"}
                    >
                        {isFavoriteLoading ? (
                            <div className="w-4 h-4 border-t-2 border-danger-500 rounded-full animate-spin"></div>
                        ) : isWishListed ? (
                            <FaHeart className="w-4 h-4" />
                        ) : (
                            <FaRegHeart className="w-4 h-4" />
                        )}
                    </button>

                    <button
                        onClick={handleCartAction}
                        disabled={isCartLoading || isFavoriteLoading || product.stockQuantity === 0}
                        className={`p-2 rounded-md transition-colors duration-200 flex items-center justify-center flex-1
      ${inCart
                                ? 'bg-success-50 text-success-600 hover:bg-success-100'
                                : product.stockQuantity === 0
                                    ? 'bg-light-50 text-light-400 cursor-not-allowed' // Disabled style
                                    : 'bg-light-50 text-light-600 hover:text-success-500 hover:bg-light-100'
                            }`}
                        aria-label={
                            product.stockQuantity === 0
                                ? "Out of stock"
                                : inCart ? "Remove from cart" : "Add to cart"
                        }
                    >
                        {isCartLoading ? (
                            <div className="w-4 h-4 border-t-2 border-success-500 rounded-full animate-spin"></div>
                        ) : inCart ? (
                            <FaCheck className="w-4 h-4" />
                        ) : product.stockQuantity === 0 ? (
                            <FaCartPlus className="w-4 h-4 opacity-50" /> // Optional: Reduce opacity for disabled state
                        ) : (
                            <FaCartPlus className="w-4 h-4" />
                        )}
                    </button>
                </div>

                {actionError && (
                    <div className="mt-2 text-center text-danger-500 text-xs">
                        {actionError}
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <>
            {view === "grid" ? <GridView /> : <ListView />}

            <QuickViewModal
                isWishListed={isWishListed}
                isInCart={inCart}
                product={product}
                isOpen={isQuickViewOpen}
                onClose={() => setIsQuickViewOpen(false)}
            />
        </>
    );
};

export default ProductCard;