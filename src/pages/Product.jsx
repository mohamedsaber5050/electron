import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart, FaStar, FaStarHalfAlt, FaExpand, FaTimes, FaInfoCircle, FaShieldAlt, FaSpinner, FaCheck, FaTrash, FaExclamationTriangle } from 'react-icons/fa';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import Breadcrumbs from '../components/Breadcrumbs';
import { AnimatePresence } from 'framer-motion';
import ShareButton from '../components/ShareButton';
import NotFound from '../components/NotFound';
import { useDispatch, useSelector } from 'react-redux';
import { getOneProductAsync } from '../store/slices/productSlice';
import LoadingPage from './Loading';
import DefaultProductImage from "../assets/no-image.png";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { addToFavorites, removeFromFavorites } from '../store/slices/favoriteSlice';
import { addToCart } from '../store/slices/cartSlice';
import { deleteReviewAsync } from '../store/slices/reviewSlice';
import { getCategoryProductsAsync } from '../store/slices/categorySlice';
import { useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { useRef } from 'react';
import { renderPrice } from '../utils/renderPrice';
import userAvatar from "./../assets/avatar.png"
import SkeletonLoader from '../components/SkeletonLoader';
import { Helmet } from 'react-helmet';
import { LazyLoadImage } from "react-lazy-load-image-component";

const ProductPage = () => {
    const { id } = useParams();
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [activeTab, setActiveTab] = useState('description');
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [isWishlistLoading, setIsWishlistLoading] = useState(false);
    const [isCartLoading, setIsCartLoading] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [deletingReviewId, setDeletingReviewId] = useState(null);

    const dispatch = useDispatch();
    const productState = useSelector((state) => state.product);
    const { token } = useSelector((state) => state.auth);
    const product = productState?.product;
    const isLoading = productState?.isLoading;
    const favState = useSelector((state) => state.favorite);
    const cartState = useSelector((state) => state.cart);
    // Add category slice to useSelector
    const catState = useSelector((state) => state.category);
    const { categoryWithProducts } = catState;

    // Check if product is out of stock
    const isOutOfStock = product?.stockQuantity === 0;

    // Get related products from the same category
    const relatedProducts = useMemo(() => {
        if (!product?.categoryId || !categoryWithProducts) {
            return [];
        }

        const categoryProducts = categoryWithProducts.products || [];
        return categoryProducts
            .filter(p => p.id !== product.id)
    }, [product, categoryWithProducts]);
    // Create ref for swiper navigation
    const swiperRef = useRef(null);

    useEffect(() => {
        dispatch(getOneProductAsync({ token, id }));

        // Get current user ID from token
        const getCurrentUserId = () => {
            try {
                const token = localStorage.getItem('electronToken');
                if (!token) return null;

                const payload = JSON.parse(atob(token.split('.')[1]));
                return payload._id;
            } catch (error) {
                return null;
            }
        };

        setCurrentUserId(getCurrentUserId());
    }, [dispatch, token, id]);

    // Fetch category products when product data is available
    useEffect(() => {
        if (product?.categoryId) {
            dispatch(getCategoryProductsAsync({ token, id: product.categoryId, params: { pageSize: 10000 } }));
        }
    }, [dispatch, token, product?.categoryId]);

    // Handle review deletion
    const handleDeleteReview = (reviewId) => {
        if (window.confirm('هل أنت متأكد من حذف هذا التقييم؟')) {
            setDeletingReviewId(reviewId);
            dispatch(deleteReviewAsync({ id: reviewId, token }))
                .unwrap()
                .then(() => {
                    toast.success('تم حذف التقييم بنجاح');
                    dispatch(getOneProductAsync({ token, id }));
                })
                .catch((error) => {
                    toast.error(error || 'حدث خطأ أثناء حذف التقييم');
                })
                .finally(() => {
                    setDeletingReviewId(null);
                });
        }
    };

    useEffect(() => {
        // Check if product is in wishlist
        if (product && favState.userFavorites) {
            const isInWishlist = favState.userFavorites.some(
                fav => fav.productId === product.id
            );
            setIsWishlisted(isInWishlist);
        }
    }, [product, favState.userFavorites]);

    const handleQuantityChange = (value) => {
        if (isOutOfStock) return;

        const newValue = quantity + value;
        if (newValue > 0 && newValue <= (product?.stockQuantity || 10)) {
            setQuantity(newValue);
        }
    };

    const renderRatingStars = (rating) => {
        return [...Array(5)].map((_, i) => {
            if (i < Math.floor(rating)) {
                return <FaStar key={i} className="text-yellow-400" />;
            } else if (i === Math.floor(rating) && rating % 1 >= 0.5) {
                return <FaStarHalfAlt key={i} className="text-yellow-400" />;
            } else {
                return <FaStar key={i} className="text-light-300" />;
            }
        });
    };

    const handleToggleWishlist = async () => {
        if (!token) {
            toast.error('يرجى تسجيل الدخول لإضافة المنتج إلى المفضلة');
            return;
        }

        setIsWishlistLoading(true);
        try {
            if (isWishlisted) {
                await dispatch(removeFromFavorites({ id: product.id, token })).unwrap();
                toast.success('تمت إزالة المنتج من المفضلة');
                setIsWishlisted(false);
            } else {
                await dispatch(addToFavorites({
                    body: { productId: product.id },
                    token,
                    productData: {
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        discountedPrice: product.discountedPrice,
                        imageUrl: product.images?.[0]?.imageUrl || ''
                    }
                })).unwrap();
                toast.success('تمت إضافة المنتج إلى المفضلة');
                setIsWishlisted(true);
            }
        } catch (error) {
            toast.error('فشل تحديث المفضلة');
        } finally {
            setIsWishlistLoading(false);
        }
    };

    const handleAddToCart = async () => {
        if (isOutOfStock) {
            toast.error('هذا المنتج نفذت الكمية حالياً');
            return;
        }

        if (!token) {
            toast.error('يرجى تسجيل الدخول لإضافة المنتج إلى السلة');
            return;
        }

        setIsCartLoading(true);
        try {
            await dispatch(addToCart({
                body: { productId: product.id, quantity },
                token,
                productData: {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    discountedPrice: product.discountedPrice,
                    imageUrl: product.images?.[0]?.imageUrl || ''
                }
            })).unwrap();
            toast.success('تمت إضافة المنتج إلى السلة بنجاح');
        } catch (error) {
            toast.error('فشل إضافة المنتج إلى السلة');
        } finally {
            setIsCartLoading(false);
        }
    };

    // Check if product is in cart
    const isInCart = product && cartState.cartProducts?.some(
        item => item.productId === product.id
    );

    // 1. Check loading state first
    if (isLoading) {
        return <SkeletonLoader pageName="product" />;
    }

    if (!product) {
        return <NotFound />;
    }

    // Calculate discount percentage
    const discountPercentage = product.hasDiscount && product.price > 0
        ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
        : 0;

    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            <Helmet>
                <title>{product?.name ? `${product.name} | Electron` : "Electron"}</title>
                <meta
                    name="description"
                    content={product?.description
                        ? product.description.replace(/<[^>]+>/g, '').slice(0, 160)
                        : "تفاصيل المنتج من Electron"}
                />
                <meta property="og:title" content={product?.name ? `${product.name} | Electron` : "Electron"} />
                <meta
                    property="og:description"
                    content={product?.description
                        ? product.description.replace(/<[^>]+>/g, '').slice(0, 160)
                        : "تسوق أحدث المنتجات من Electron"}
                />
                <meta property="og:type" content="product" />
                <meta
                    property="og:image"
                    content={product?.images?.[0]
                        ? "https://graduation-project-saif.runasp.net/" + product.images[0].imageUrl
                        : DefaultProductImage}
                />
            </Helmet>

            {/* Breadcrumb */}
            <Breadcrumbs
                items={[
                    { label: "الرئيسية", href: "/" },
                    { label: product.categoryName, href: `/category/${product.categoryId}` },
                    { label: product.name, href: `/products/${product.id}` },
                ]}
                className="mb-6"
            />

            {/* Product Main Section */}
            <div className="grid md:grid-cols-5 gap-8 mb-12 bg-white">
                {/* Product Images */}
                <div className="md:col-span-2">
                    <div className="relative bg-light-50 rounded-lg overflow-hidden mb-4 h-56 md:h-96 flex items-center justify-center">
                        {product.images?.length > 0 ? (
                            <>
                                <LazyLoadImage
                                    src={"https://graduation-project-saif.runasp.net/" + (product.images[selectedImage]?.imageUrl || product.images[0]?.imageUrl)}
                                    alt={product.name}
                                    className="w-full h-full object-contain cursor-zoom-in"
                                    onClick={() => setIsImageModalOpen(true)}
                                    onError={(e) =>
                                        e.target.src = DefaultProductImage
                                    }
                                />
                                {/* Out of stock overlay */}
                                {/* {isOutOfStock && (
                                    <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center">
                                        <div className="bg-gray-700 text-white px-4 py-2 rounded-md font-bold">
                                            نفذت الكمية
                                        </div>
                                    </div>
                                )} */}
                            </>
                        ) : (
                            <p className="text-light-500">لا توجد صورة</p>
                        )}
                        <div className="absolute bottom-3 start-3 bg-black/50 text-white p-2 rounded-full">
                            <FaExpand size={16} />
                        </div>
                    </div>
                </div>

                {/* Product Info */}
                <div className="md:col-span-3 ">
                    <div className="flex justify-between items-start">
                        <div>
                            {product.brandName && (
                                <span className="text-light-600 hover:text-primary-500 text-sm mb-1 block">
                                    <Link to={`/brand/${product.brandId}`}>{product.brandName}</Link>
                                </span>
                            )}
                            <h1 className="text-2xl md:text-3xl font-bold text-light-800 mb-3">{product.name}</h1>
                            <div className="flex items-center mb-4 gap-2">
                                <div className="flex">
                                    {renderRatingStars(product.mainRating)}
                                </div>
                                <span className="text-light-500 text-sm">({product.reviewCount} تقييمات)</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleToggleWishlist}
                                disabled={isWishlistLoading}
                                className={`p-2 transition-colors ${isWishlisted ? 'text-danger-500' : 'text-light-500 hover:text-danger-500'}`}
                                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                            >
                                {isWishlistLoading ? (
                                    <FaSpinner className="animate-spin" size={22} />
                                ) : isWishlisted ? (
                                    <FaHeart size={22} />
                                ) : (
                                    <FaRegHeart size={22} />
                                )}
                            </button>
                            <ShareButton productSlug={product.id} />
                        </div>
                    </div>

                    <div className="mb-6 p-4 bg-light-50 rounded-lg">
                        {product.hasDiscount ? (
                            <div className="flex items-center gap-3">
                                <span className="text-lg sm:text-xl md:text-3xl font-bold text-light-800">{renderPrice(product.discountedPrice, "lg")}</span>
                                <span className="text-lg md:text-xl text-light-500 line-through">{renderPrice(product.price, "md")}</span>
                                {discountPercentage > 0 && (
                                    <span className="bg-danger-100 text-danger-600 px-2 py-1 rounded text-sm font-medium">
                                        توفير {discountPercentage}%
                                    </span>
                                )}
                            </div>
                        ) : (
                            <span className="text-lg sm:text-xl md:text-3xl font-bold text-light-800">{renderPrice(product.price, "lg")}</span>
                        )}
                        <div className={`mt-3 font-medium flex items-center ${isOutOfStock ? 'text-gray-600' : 'text-green-600'}`}>
                            <FaInfoCircle className="me-1" />
                            <span>{isOutOfStock ? "نفذت الكمية" : `متوفر (${product.stockQuantity} وحدة)`}</span>
                        </div>
                        {product.soldCount > 0 && (
                            <div className="mt-2 text-light-600 text-sm">
                                <span>تم بيع: {product.soldCount} وحدة</span>
                            </div>
                        )}
                    </div>

                    {/* Out of stock message */}
                    {isOutOfStock && (
                        <div className="mb-6 bg-gray-100 border border-gray-300 rounded-lg p-4 flex items-center gap-3">
                            <FaExclamationTriangle className="text-gray-600" size={20} />
                            <div>
                                <h4 className="font-bold text-gray-800">نفذت الكمية حاليًا</h4>
                                <p className="text-sm text-gray-600">هذا المنتج غير متوفر في المخزون حالياً</p>
                            </div>
                        </div>
                    )}

                    {product.hasDiscount && !isOutOfStock && (
                        <div className="mb-6 bg-primary-50 border border-primary-100 rounded-lg p-3">
                            <div className="flex items-center">
                                <div className="bg-primary-100 p-2 rounded-full me-3">
                                    <FaShieldAlt className="text-primary-500" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-primary-800">عرض خاص!</h4>
                                    <p className="text-sm text-primary-600">خصم {discountPercentage}%</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex items-center gap-2 sm:gap-3 md:gap-4 lg:gap-4">
                        {/* Quantity Selector */}
                        <div className={`${isOutOfStock ? 'opacity-50' : ''}`}>
                            <div className="flex items-center">
                                <button
                                    onClick={() => handleQuantityChange(-1)}
                                    disabled={isOutOfStock}
                                    className={`px-4 py-3 border border-light-300 rounded-e-lg ${isOutOfStock ? 'cursor-not-allowed' : 'hover:bg-light-100'}`}
                                >
                                    -
                                </button>
                                <span className="px-6 py-3 border-t border-b border-light-300 text-center">{quantity}</span>
                                <button
                                    onClick={() => handleQuantityChange(1)}
                                    disabled={isOutOfStock}
                                    className={`px-4 py-3 border border-light-300 rounded-s-lg ${isOutOfStock ? 'cursor-not-allowed' : 'hover:bg-light-100'}`}
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <button
                            onClick={handleAddToCart}
                            disabled={isCartLoading || isInCart || isOutOfStock}
                            className={`py-3 px-5 rounded-lg flex items-center justify-center transition-colors font-medium ${isOutOfStock
                                ? 'bg-gray-400 text-white cursor-not-allowed'
                                : isInCart
                                    ? 'bg-success-600 text-white cursor-not-allowed'
                                    : 'bg-primary-600 hover:bg-primary-700 text-white'
                                }`}
                        >
                            {isCartLoading ? (
                                <FaSpinner className="animate-spin me-2" />
                            ) : isOutOfStock ? (
                                "نفذت الكمية"
                            ) : isInCart ? (
                                <>
                                    <FaCheck className="me-2" />
                                    في السلة
                                </>
                            ) : (
                                <>
                                    <FaShoppingCart className="me-2" />
                                    أضف إلى السلة
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <div className="mb-12 bg-light-100 rounded-lg shadow-sm overflow-hidden">
                <div className="border-b border-light-200">
                    <nav className="flex">
                        <button
                            onClick={() => setActiveTab('description')}
                            className={`py-4 px-6 border-b-2 font-medium ${activeTab === 'description' ? 'border-primary-500 text-primary-600' : 'border-transparent text-light-500 hover:text-light-700'}`}
                        >
                            الوصف
                        </button>
                        <button
                            onClick={() => setActiveTab('reviews')}
                            className={`py-4 px-6 border-b-2 font-medium ${activeTab === 'reviews' ? 'border-primary-500 text-primary-600' : 'border-transparent text-light-500 hover:text-light-700'}`}
                        >
                            التقييمات ({product.reviewCount})
                        </button>
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'description' && (
                        <div>
                            <h3 className="text-lg font-bold text-light-800 mb-4">تفاصيل المنتج</h3>
                            <div
                                className="prose max-w-none text-light-600"
                                dangerouslySetInnerHTML={{ __html: product.description }}
                            />
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-light-800">تقييمات العملاء</h3>
                            </div>
                            {product.reviews?.length > 0 ? (
                                <div className="space-y-6">
                                    {product.reviews.map((review) => (
                                        <div key={review.id} className="border-b border-light-200 pb-4">
                                            <div className="flex justify-between items-start mb-2">

                                                {/* Avatar + Name + Date */}
                                                <div className="flex items-start gap-3">
                                                    <img
                                                        src={userAvatar}
                                                        alt="User Avatar"
                                                        className="w-10 h-10 rounded-full object-contain"
                                                    />
                                                    <div>
                                                        <span className="font-medium text-light-800">{review.reviewerName}</span>
                                                        <span className="text-light-500 text-xs block mt-1">
                                                            {new Date(review.createdAt).toLocaleString('ar-EG', {
                                                                weekday: 'long',
                                                                year: 'numeric',
                                                                month: 'long',
                                                                day: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                                hour12: true,
                                                                timeZone: 'Asia/Riyadh',
                                                            })}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Delete button for current user's reviews */}
                                                {currentUserId === review.userId && (
                                                    <button
                                                        onClick={() => handleDeleteReview(review.id)}
                                                        className="flex items-center text-danger-600 hover:text-danger-800 text-sm"
                                                        disabled={deletingReviewId === review.id}
                                                    >
                                                        {deletingReviewId === review.id ? (
                                                            <>
                                                                <FaSpinner className="animate-spin me-1" />
                                                                جاري الحذف...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <FaTrash className="me-1" />
                                                                حذف التقييم
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>

                                            {/* Rating */}
                                            <div className="flex mb-2">{renderRatingStars(review.rating)}</div>

                                            {/* Comment */}
                                            <p className="text-light-600">{review.comment}</p>
                                        </div>
                                    ))}

                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-light-500 mb-4">لا توجد تقييمات حتى الآن</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Related Products */}
            <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-light-800">منتجات ذات صلة</h2>
                </div>

                {relatedProducts.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        {relatedProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                userFavorites={favState.userFavorites}
                                cartProducts={cartState.cartProducts}
                                view='grid'
                            />
                        ))}
                    </div>
                ) : (
                    <p className="text-light-600 text-center py-6">لا توجد منتجات ذات صلة</p>
                )}
            </div>

            {/* Image Modal */}
            <AnimatePresence>
                {isImageModalOpen && (
                    <motion.div
                        className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsImageModalOpen(false)}
                    >
                        <button
                            className="absolute top-4 start-4 text-white text-2xl z-10"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsImageModalOpen(false);
                            }}
                            aria-label="Close image viewer"
                        >
                            <FaTimes />
                        </button>
                        <motion.div
                            className="relative max-w-4xl w-full h-full flex items-center justify-center"
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {product.images?.length > 0 ? (
                                <LazyLoadImage
                                    src={"https://graduation-project-saif.runasp.net/" + (product.images[selectedImage]?.imageUrl || product.images[0]?.imageUrl)}
                                    alt={product.name}
                                    className="w-full h-full object-contain cursor-zoom-in"
                                    onClick={() => setIsImageModalOpen(true)}
                                    onError={(e) => {
                                        e.target.src = DefaultProductImage;
                                    }}
                                />
                            ) : (
                                <p className="text-light-500">لا توجد صورة</p>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProductPage;


// <Swiper
//                     modules={[Navigation, Pagination, Autoplay]}
//                     spaceBetween={20}
//                     slidesPerView={1}
//                     breakpoints={{
//                         640: { slidesPerView: 2 },
//                         768: { slidesPerView: 3 },
//                         1024: { slidesPerView: 4 }
//                     }}
//                     autoplay={{ delay: 5000, disableOnInteraction: false }}
//                     onSwiper={(swiper) => {
//                         swiperRef.current = swiper;
//                     }}
//                     className="related-products-swiper"
//                 >
//                     {relatedProducts.map((product) => (
//                         <SwiperSlide key={product.id} className=''>
//                             <motion.div
//                                 initial={{ opacity: 0, y: 20 }}
//                                 animate={{ opacity: 1, y: 0 }}
//                                 transition={{ duration: 0.3 }}
//                             >
//                                 <ProductCard
//                                     product={product}
//                                     userFavorites={favState.userFavorites}
//                                     cartProducts={cartState.cartProducts}
//                                     view='grid'
//                                 />
//                             </motion.div>
//                         </SwiperSlide>
//                     ))}
//                 </Swiper>