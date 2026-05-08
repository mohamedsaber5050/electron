import { useEffect, useState } from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar, FaArrowRight, FaEdit, FaTrash } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { getOneProductForAdminAsync } from '../store/slices/productSlice';
import userAvatar from "./../assets/avatar.png"
const ProductDetailPage = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);
    const productState = useSelector((state) => state.product);
    const product = productState?.productForAdmin;
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        dispatch(getOneProductForAdminAsync({ token, id }));
    }, [dispatch, token, id]);

    if (!product) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="text-center">
                    <div className="text-3xl font-bold text-gray-500 mb-4">المنتج غير موجود</div>
                    <Link to="/dashboard/products" className="text-blue-500 hover:underline">
                        <FaArrowRight className="inline me-2" />
                        العودة إلى المنتجات
                    </Link>
                </div>
            </div>
        );
    }

    // Render star rating
    const renderRating = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < fullStars; i++) {
            stars.push(<FaStar key={`full-${i}`} className="text-yellow-400" />);
        }

        if (hasHalfStar) {
            stars.push(<FaStarHalfAlt key="half" className="text-yellow-400" />);
        }

        const emptyStars = 5 - stars.length;
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<FaRegStar key={`empty-${i}`} className="text-yellow-400" />);
        }

        return stars;
    };

    // Format date
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('ar-EG', options);
    };

    if (productState.isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="text-gray-500">جارٍ التحميل...</div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Breadcrumbs and navigation */}
                <div className="mb-6">
                    <nav className="flex" aria-label="Breadcrumb">
                        <ol className="inline-flex items-center space-x-1 md:space-x-3">
                            <li className="inline-flex items-center">
                                <Link to="/dashboard" className="text-blue-600 hover:text-blue-800">
                                    لوحة التحكم
                                </Link>
                            </li>
                            <li>
                                <div className="flex items-center">
                                    <span className="mx-2 text-gray-400">/</span>
                                    <Link to="/dashboard/products" className="text-blue-600 hover:text-blue-800">
                                        المنتجات
                                    </Link>
                                </div>
                            </li>
                            <li aria-current="page">
                                <div className="flex items-center">
                                    <span className="mx-2 text-gray-400">/</span>
                                    <span className="text-gray-500">{product.name}</span>
                                </div>
                            </li>
                        </ol>
                    </nav>

                    <div className="flex justify-between items-center mt-4">
                        <Link to="/dashboard/products" className="flex items-center text-blue-600 hover:text-blue-800">
                            <FaArrowRight className="me-2" />
                            العودة إلى المنتجات
                        </Link>
                        <div className="flex space-x-2">
                            <Link
                                to={`/dashboard/products/edit/${product.id}`}
                                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                            >
                                <FaEdit className="me-2" />
                                تعديل المنتج
                            </Link>
                            <button className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition">
                                <FaTrash className="me-2" />
                                حذف المنتج
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main product card */}
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="md:flex">
                        {/* Product images */}
                        <div className="md:w-2/5 p-6">
                            <div className="mb-4 bg-gray-100 rounded-lg overflow-hidden">
                                {product.images && product.images.length > 0 ? (
                                    <img
                                        src={`https://graduation-project-saif.runasp.net${product.images[activeImage].imageUrl}`}
                                        alt={product.name}
                                        className="w-full h-96 object-contain"
                                    />
                                ) : (
                                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-96 flex items-center justify-center text-gray-500">
                                        لا توجد صور متاحة
                                    </div>
                                )}
                            </div>

                            {product.images && product.images.length > 1 && (
                                <div className="flex space-x-2 overflow-x-auto py-2">
                                    {product.images.map((image, index) => (
                                        <button
                                            key={image.id}
                                            onClick={() => setActiveImage(index)}
                                            className={`flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 ${index === activeImage ? 'border-blue-500' : 'border-gray-200'
                                                }`}
                                        >
                                            <img
                                                src={`https://graduation-project-saif.runasp.net${image.imageUrl}`}
                                                alt={`${product.name} صورة مصغرة ${index + 1}`}
                                                className="w-full h-full object-contain"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product details */}
                        <div className="md:w-3/5 p-6 border-t md:border-t-0 md:border-r border-gray-200">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                                    <div className="text-sm text-gray-500 mb-4">
                                        رمز المنتج: {product.sku} | تاريخ الإنشاء: {formatDate(product.createdAt)}
                                    </div>
                                </div>
                                <span
                                    className={`px-3 py-1 rounded-full text-sm font-medium ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}
                                >
                                    {product.isActive ? 'نشط' : 'غير نشط'}
                                </span>
                            </div>

                            {/* Rating and sales */}
                            <div className="flex items-center mb-6">
                                <div className="flex me-2">
                                    {renderRating(product.mainRating)}
                                </div>
                                <span className="text-gray-600">({product.reviewCount} تقييمات)</span>
                                <div className="mx-4 h-5 w-px bg-gray-300"></div>
                                <div className="text-gray-600">
                                    <span className="font-medium">المبيعات: </span>
                                    {product.realSoldCount || 0} وحدة
                                </div>
                            </div>

                            {/* Price */}
                            <div className="mb-6">
                                {product.hasDiscount ? (
                                    <>
                                        <div className="flex items-center">
                                            <span className="text-3xl font-bold text-gray-900">
                                                {product.discountedPrice?.toFixed(2)} ر.س
                                            </span>
                                            <span className="ms-3 px-2 py-1 bg-red-100 text-red-800 text-sm font-medium rounded">
                                                وفر {((product?.price - product?.discountedPrice) / product?.price * 100)?.toFixed(0)}%
                                            </span>
                                        </div>
                                        <div className="text-lg text-gray-500 line-through">
                                            {product?.price.toFixed(2)} ر.س
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-3xl font-bold text-gray-900">{product?.price?.toFixed(2)} ر.س</div>
                                )}
                            </div>

                            {/* Stock */}
                            <div className="mb-6">
                                <span
                                    className={`px-3 py-1 rounded-full text-sm font-medium ${product.stockQuantity > 10
                                        ? 'bg-green-100 text-green-800'
                                        : product.stockQuantity > 0
                                            ? 'bg-yellow-100 text-yellow-800'
                                            : 'bg-red-100 text-red-800'
                                        }`}
                                >
                                    {product.stockQuantity > 0 ? `${product.stockQuantity} متاح في المخزون` : 'نفد المخزون'}
                                </span>
                            </div>

                            {/* Category and Brand */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <h3 className="text-sm font-medium text-gray-500 mb-1">الفئة</h3>
                                    <p className="text-lg font-medium">{product.categoryName}</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <h3 className="text-sm font-medium text-gray-500 mb-1">العلامة التجارية</h3>
                                    <p className="text-lg font-medium">{product.brandName}</p>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mb-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-3">الوصف</h2>
                                <div
                                    className="prose max-w-none text-gray-700"
                                    dangerouslySetInnerHTML={{ __html: product.description }}
                                />                            </div>

                            {/* Additional info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <h3 className="text-sm font-medium text-blue-700 mb-1">المبيعات المعلن عنها</h3>
                                    <p className="text-xl font-bold text-blue-900">{product.soldCount || 0}</p>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <h3 className="text-sm font-medium text-green-700 mb-1">المبيعات الفعلية</h3>
                                    <p className="text-xl font-bold text-green-900">{product.realSoldCount || 0}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews section */}
                <div className="bg-white rounded-xl shadow-md mt-6 p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">تقييمات العملاء</h2>

                    {product.reviews && product.reviews.length > 0 ? (
                        <div className="space-y-6">
                            {product.reviews.map((review) => (
                                <div
                                    key={review.id}
                                    className="border-b border-gray-200 pb-6 last:border-0 last:pb-0"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        {/* Avatar + Name */}
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={userAvatar}
                                                alt="User Avatar"
                                                className="w-10 h-10 rounded-full object-contain"
                                            />
                                            <h3 className="font-bold text-gray-900">{review.reviewerName}</h3>
                                        </div>

                                        {/* Date */}
                                        <span className="text-gray-500 text-sm">{formatDate(review.createdAt)}</span>
                                    </div>

                                    {/* Rating */}
                                    <div className="flex mb-3">{renderRating(review.rating)}</div>

                                    {/* Comment */}
                                    <p className="text-gray-700">{review.comment}</p>
                                </div>
                            ))}

                        </div>
                    ) : (
                        <div className="text-center py-10">
                            <div className="text-gray-500 mb-2">لا توجد تقييمات بعد</div>
                            <p className="text-gray-400">لم يتلق هذا المنتج أي تقييمات بعد.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;