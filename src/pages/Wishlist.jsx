// src/pages/Wishlist.jsx
import { FiHeart, FiX, FiShare2, FiBell, FiShoppingCart, FiEye } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { GetUserFavorites, removeFromFavorites } from '../store/slices/favoriteSlice';
import DefaultProductImage from "../assets/no-image.png";
import Breadcrumbs from '../components/Breadcrumbs';
import { addToCart } from '../store/slices/cartSlice';
import { useState } from 'react';
import { renderPrice } from '../utils/renderPrice';
import SkeletonLoader from '../components/SkeletonLoader';
import { Helmet } from 'react-helmet';
import { LazyLoadImage } from "react-lazy-load-image-component";

const WishlistPage = () => {
    const dispatch = useDispatch();
    const state = useSelector((state) => state.favorite);
    const cartState = useSelector((state) => state.cart);
    const { token } = useSelector((state) => state.auth);
    const userFavorites = state?.userFavorites || [];
    const { pageNumber, pageSize, totalCount } = state?.paginationData || {};
    const cartProducts = cartState?.cartProducts || [];
    const isLoading = state?.isLoading || false;
    const error = state?.error || null;

    // State for pagination
    const [params, setParams] = useState({
        pageNumber: 1,
        pageSize: 10
    });

    // Calculate total pages for pagination
    const totalPages = Math.ceil(totalCount / pageSize) || 1;

    useEffect(() => {
        dispatch(GetUserFavorites({
            token,
            params
        }));
    }, [dispatch, token, params]);

    const navigate = useNavigate();

    const removeItem = async (id) => {
        try {
            if (!token) {
                toast.error('يرجى تسجيل الدخول لإزالة المنتج من قائمة الرغبات');
                return;
            }
            await dispatch(removeFromFavorites({ id, token })).unwrap();
            toast.success('تمت إزالة المنتج من قائمة الرغبات');
        } catch (err) {
            toast.error('فشل إزالة المنتج من قائمة الرغبات');
        }
    };

    const handleAddToCart = async (product) => {
        // Check if product is out of stock
        if (product.stockQuantity === 0) {
            toast.error('هذا المنتج نفذت الكمية حالياً');
            return;
        }

        try {
            if (!token) {
                toast.error('يرجى تسجيل الدخول لإضافة المنتج إلى السلة');
                return;
            }
            const body = { productId: product.id, quantity: 1 };
            await dispatch(addToCart({
                body,
                token,
                productData: {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    discountedPrice: product.discountedPrice,
                    imageUrl: product.imageUrl
                }
            })).unwrap();
            toast.success('تمت إضافة المنتج إلى السلة بنجاح');
        } catch (err) {
            toast.error('فشل إضافة المنتج إلى السلة');
        }
    };

    // Handle pagination
    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > totalPages) return;

        setParams(prev => ({
            ...prev,
            pageNumber: newPage
        }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePageSizeChange = (newPageSize) => {
        if (newPageSize < 1 || newPageSize > 10) return;
        setParams(prev => ({
            ...prev,
            pageSize: newPageSize,
            pageNumber: 1 // Reset to first page on page size change
        }));
    };

    const handleShare = (product) => {
        const currentDomain = window.location.origin; // 👈 يجيب الدومين الحالي
        const productUrl = `${currentDomain}/product/${product.productId}`;
        const shareData = {
            title: product.name,
            text: `Check out this product: ${product.name}`,
            url: productUrl
        };

        if (navigator.share) {
            navigator.share(shareData)
                .then(() => toast.success('تم مشاركة المنتج بنجاح'))
                .catch((error) => toast.error('فشل مشاركة المنتج'));
        } else {
            // Fallback
            navigator.clipboard.writeText(productUrl)
                .then(() => toast.success('تم نسخ رابط المنتج إلى الحافظة'))
                .catch((error) => toast.error('فشل نسخ رابط المنتج'));
        }
    };

    if (isLoading) {
        return (
            <SkeletonLoader pageName="wishlist" />
        );
    }

    if (error) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <div className="text-danger-500 text-2xl mb-4">⚠️</div>
                <p className="text-lg text-light-800">حدث خطأ أثناء تحميل قائمة المفضلة</p>
                <p className="text-light-600 mt-2">{error.message || 'يرجى المحاولة لاحقًا'}</p>
                <button
                    onClick={() => dispatch(GetUserFavorites({ token, params }))}
                    className="mt-4 bg-primary-600 text-white px-6 py-2 rounded-lg"
                >
                    إعادة المحاولة
                </button>
            </div>
        );
    }

    return (
        <div className="">
            <main className="container mx-auto px-4 py-8">
                <Helmet>
                    <title>قائمة رغباتي | Electron</title>
                    <meta
                        name="description"
                        content="تصفح المنتجات المفضلة لديك في Electron، أضفها إلى سلة التسوق أو شاركها بسهولة."
                    />
                    <meta property="og:title" content="قائمة رغباتي - Electron" />
                    <meta
                        property="og:description"
                        content="تابع منتجاتك المفضلة على Electron مع إمكانية إضافتها للسلة أو مشاركتها."
                    />
                    <meta property="og:type" content="website" />
                </Helmet>

                <Breadcrumbs
                    items={[
                        { label: "الرئيسية", href: "/" },
                        { label: "المفضلة", href: "/wishlist" },
                    ]}
                    className="mb-6"
                />
                <section>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-light-800">
                            قائمة رغباتي <span className="text-danger-600">({totalCount} {totalCount === 1 ? 'منتج' : 'منتجات'})</span>
                        </h2>

                        {/* dropdown to change page size */}
                        <div className="flex items-center">
                            <p className="text-lg text-light-800 me-2">عرض</p>
                            <select
                                value={params.pageSize}
                                onChange={() => handlePageSizeChange(parseInt(event.target.value))}
                                className="bg-white border border-light-300 text-light-800 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            >
                                <option value={5}>5 منتجات</option>
                                <option value={10}>10 منتجات</option>
                                <option value={20}>20 منتجات</option>
                                <option value={50}>50 منتجات</option>
                            </select>
                        </div>
                    </div>

                    <AnimatePresence>
                        {userFavorites.length === 0 ? (
                            <motion.div
                                key="empty-wishlist"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="empty-wishlist bg-white rounded-lg shadow-sm p-12 text-center"
                            >
                                <div className="max-w-md mx-auto">
                                    <motion.div
                                        initial={{ scale: 0.8 }}
                                        animate={{ scale: 1 }}
                                        className="w-24 h-24 mx-auto mb-4 bg-light-100 rounded-full flex items-center justify-center"
                                    >
                                        <FiHeart size={48} className="text-light-400" />
                                    </motion.div>
                                    <h3 className="text-lg font-medium text-light-700 mb-2">قائمة الرغبات فارغة</h3>
                                    <p className="text-light-500 mb-6">لم تقم بإضافة أي منتجات إلى قائمة الرغبات بعد</p>
                                    <button
                                        onClick={() => navigate('/shop')}
                                        className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg transition duration-200"
                                    >
                                        تصفح المنتجات
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <>
                                <motion.div
                                    key="wishlist-items"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="grid grid-cols-1 gap-6"
                                >
                                    {userFavorites.map((item) => {
                                        const isOutOfStock = item.product?.stockQuantity === 0;
                                        const isInCart = cartProducts.some(cartItem => cartItem.productId === item.productId);

                                        return (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row border border-light-200 hover:shadow-md transition-shadow"
                                            >
                                                {/* Product Image */}
                                                <div className="md:w-1/4 p-4 flex items-center justify-center bg-light-50">
                                                    <div className="relative group">
                                                        <LazyLoadImage
                                                            src={
                                                                item.product?.imageUrl
                                                                    ? `https://graduation-project-saif.runasp.net${item.product.imageUrl}`
                                                                    : DefaultProductImage
                                                            }
                                                            alt={item.product?.name || "منتج"}
                                                            className="w-48 h-48 object-contain"
                                                            onError={(e) => {
                                                                e.target.src = DefaultProductImage;
                                                            }}
                                                        />
                                                        {/* Out of stock overlay */}
                                                        {/* {isOutOfStock && (
                                                            <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center">
                                                                <div className="bg-gray-700 text-white px-3 py-1 rounded-md font-bold text-sm">
                                                                    نفذت الكمية
                                                                </div>
                                                            </div>
                                                        )} */}
                                                        <div className={`absolute top-2 right-2 text-xs px-2 py-1 rounded ${isOutOfStock ? 'bg-gray-600 text-white' : 'bg-primary-500 text-white'}`}>
                                                            {isOutOfStock
                                                                ? "نفذت الكمية"
                                                                : `${item.product?.stockQuantity} متوفر`}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Product Details */}
                                                <div className="p-6 md:w-3/4 flex flex-col justify-between">
                                                    <div>
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <h3 className="text-xl font-bold text-light-800 mb-2">
                                                                    {item.product?.name || "اسم المنتج نفذت الكمية"}
                                                                </h3>
                                                                <p className="text-light-500 text-sm mb-4">
                                                                    تم الإضافة في {new Date(item.createdAt).toLocaleDateString('ar-EG')}
                                                                </p>
                                                            </div>
                                                            <button
                                                                onClick={() => removeItem(item.productId)}
                                                                className="text-light-400 hover:text-danger-500 p-2 transition-colors"
                                                                aria-label="إزالة من المفضلة"
                                                            >
                                                                <FiX size={24} />
                                                            </button>
                                                        </div>

                                                        {/* Price */}
                                                        <div className="flex items-center gap-4 mb-4">
                                                            {item.product?.hasDiscount ? (
                                                                <>
                                                                    <span className="text-xl font-bold text-primary-600 flex items-center">
                                                                        {renderPrice(item.product.discountedPrice || item.product.price, "lg")}
                                                                    </span>
                                                                    <span className="text-light-500 line-through flex items-center">
                                                                        {renderPrice(item.product.price, "md")}
                                                                    </span>
                                                                    <span className="bg-danger-100 text-danger-700 px-2 py-1 rounded text-sm">
                                                                        خصم {((1 - (item.product.discountedPrice / item.product.price)) * 100).toFixed(0)}%
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <span className="text-xl font-bold text-primary-600 flex items-center">
                                                                    {renderPrice(item.product?.price, "lg")}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Rating */}
                                                        {item.product?.mainRating > 0 && (
                                                            <div className="flex items-center mb-4">
                                                                <div className="flex text-yellow-400">
                                                                    {[...Array(5)].map((_, i) => (
                                                                        <span key={i}>
                                                                            {i < Math.floor(item.product.mainRating) ? '★' : '☆'}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                                <span className="text-light-500 text-sm mr-2">
                                                                    ({item.product.reviewCount || 0} تقييم)
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex flex-wrap gap-3 mt-4">
                                                        <button
                                                            onClick={() => navigate(`/product/${item.product.id}`)}
                                                            className="flex-1 md:flex-none bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                                        >
                                                            <FiEye />
                                                            عرض المنتج
                                                        </button>
                                                        {isOutOfStock ? (
                                                            <button
                                                                disabled
                                                                className="flex-1 md:flex-none bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 opacity-50 cursor-not-allowed"
                                                            >
                                                                <FiShoppingCart />
                                                                نفذت الكمية
                                                            </button>
                                                        ) : isInCart ? (
                                                            <button
                                                                disabled
                                                                className="flex-1 md:flex-none bg-success-600 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 opacity-50 cursor-not-allowed"
                                                            >
                                                                <FiShoppingCart />
                                                                في السلة
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleAddToCart(item.product)}
                                                                className="flex-1 md:flex-none bg-light-100 hover:bg-light-200 text-light-800 px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                                            >
                                                                <FiShoppingCart />
                                                                أضف للسلة
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleShare(item)}
                                                            className="flex-1 md:flex-none bg-white border border-light-300 hover:bg-light-100 text-light-800 px-4 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                                        >
                                                            <FiShare2 />
                                                            مشاركة
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </motion.div>
                                {/* Pagination Controls */}
                                {totalCount > 1 && (
                                    <div className="mt-8 flex justify-center">
                                        <nav className="flex items-center gap-1">
                                            <button
                                                onClick={() => handlePageChange(pageNumber - 1)}
                                                disabled={pageNumber === 1}
                                                className={`px-3 py-1 border rounded-lg ${pageNumber === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}`}
                                                style={{
                                                    borderColor: 'var(--color-light-300)',
                                                    color: pageNumber === 1 ? 'var(--color-light-400)' : 'var(--color-light-700)'
                                                }}
                                            >
                                                السابق
                                            </button>

                                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                let pageNum;
                                                if (totalPages <= 5) {
                                                    pageNum = i + 1;
                                                } else if (pageNumber <= 3) {
                                                    pageNum = i + 1;
                                                } else if (pageNumber >= totalPages - 2) {
                                                    pageNum = totalPages - 4 + i;
                                                } else {
                                                    pageNum = pageNumber - 2 + i;
                                                }

                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => handlePageChange(pageNum)}
                                                        className={`px-3 py-1 border rounded-lg ${pageNum === pageNumber ? 'text-white' : 'hover:bg-gray-100'}`}
                                                        style={{
                                                            borderColor: pageNum === pageNumber ? 'var(--color-primary-500)' : 'var(--color-light-300)',
                                                            backgroundColor: pageNum === pageNumber ? 'var(--color-primary-500)' : 'transparent',
                                                            color: pageNum === pageNumber ? 'var(--color-light-50)' : 'var(--color-light-700)'
                                                        }}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}

                                            {totalPages > 5 && pageNumber < totalPages - 2 && (
                                                <span
                                                    className="px-3 py-1"
                                                    style={{ color: 'var(--color-light-600)' }}
                                                >
                                                    ...
                                                </span>
                                            )}

                                            {totalPages > 5 && pageNumber < totalPages - 2 && (
                                                <button
                                                    onClick={() => handlePageChange(totalPages)}
                                                    className={`px-3 py-1 border rounded-lg ${totalPages === pageNumber ? 'text-white' : 'hover:bg-gray-100'}`}
                                                    style={{
                                                        borderColor: totalPages === pageNumber ? 'var(--color-primary-500)' : 'var(--color-light-300)',
                                                        backgroundColor: totalPages === pageNumber ? 'var(--color-primary-500)' : 'transparent',
                                                        color: totalPages === pageNumber ? 'var(--color-light-50)' : 'var(--color-light-700)'
                                                    }}
                                                >
                                                    {totalPages}
                                                </button>
                                            )}

                                            <button
                                                onClick={() => handlePageChange(pageNumber + 1)}
                                                disabled={pageNumber === totalPages}
                                                className={`px-3 py-1 border rounded-lg ${pageNumber === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}`}
                                                style={{
                                                    borderColor: 'var(--color-light-300)',
                                                    color: pageNumber === totalPages ? 'var(--color-light-400)' : 'var(--color-light-700)'
                                                }}
                                            >
                                                التالي
                                            </button>
                                        </nav>
                                    </div>
                                )}
                            </>
                        )}
                    </AnimatePresence>
                </section>
            </main>
        </div>
    );
};

export default WishlistPage;