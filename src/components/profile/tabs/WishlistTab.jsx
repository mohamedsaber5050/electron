// src/components/profile/tabs/WishlistTab.jsx
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaRegHeart, FaChevronLeft } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { GetUserFavorites } from '../../../store/slices/favoriteSlice';
import ProductCard from '../../ProductCard';
import { GetUserCart } from '../../../store/slices/cartSlice';

const WishlistTab = () => {
    const dispatch = useDispatch();
    const { token } = useSelector(state => state.auth);
    const wishlistState = useSelector(state => state.favorite);
    const cartState = useSelector(state => state.cart);
    const [displayedProducts, setDisplayedProducts] = useState([]);
    const maxDisplayCount = 8;

    useEffect(() => {
        if (token) {
            dispatch(GetUserFavorites({ token }));
            dispatch(GetUserCart({ token }));
        }
    }, [dispatch, token]);

    useEffect(() => {
        if (wishlistState.userFavorites && wishlistState.userFavorites.length > 0) {
            // Always keep the latest 8 products
            const latestProducts = wishlistState.userFavorites.slice(0, maxDisplayCount);
            setDisplayedProducts(latestProducts);
        }
    }, [wishlistState.userFavorites]);

    const wishlist = wishlistState.userFavorites || [];
    const cartProducts = cartState.cartProducts || [];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-sm overflow-hidden"
        >
            <div className="p-6 border-b border-light-200 flex justify-between items-center">
                <h2 className="text-xl font-bold">قائمة الرغبات</h2>
                {wishlist.length > 0 && (
                    <Link
                        to="/wishlist"
                        className="text-primary-600 text-sm hover:text-primary-800 flex items-center"
                    >
                        عرض الكل
                        <FaChevronLeft className="mr-1" size={12} />
                    </Link>
                )}
            </div>

            {wishlist.length === 0 ? (
                <div className="p-8 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center bg-light-100">
                        <FaRegHeart className="text-2xl text-light-400" />
                    </div>
                    <p className="mb-4 text-light-600">قائمة الرغبات فارغة</p>
                    <Link
                        to="/shop"
                        className="inline-block px-6 py-2 rounded-lg text-white bg-primary-600 hover:bg-primary-700 transition-colors"
                    >
                        تصفح المتجر
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-6">
                        {displayedProducts
                        .filter(favorite => favorite.product !== null).map(favorite => (
                            <ProductCard
                                key={favorite.id}
                                product={favorite.product}
                                userFavorites={wishlist}
                                cartProducts={cartProducts}
                                view='grid'
                            />
                        ))}
                    </div>

                    {wishlist.length > maxDisplayCount && (
                        <div className="p-4 border-t border-light-200 text-center">
                            <Link
                                to="/wishlist"
                                className="text-primary-600 font-medium hover:text-primary-800 inline-flex items-center"
                            >
                                عرض جميع المنتجات ({wishlist.length})
                                <FaChevronLeft className="mr-1" size={12} />
                            </Link>
                        </div>
                    )}
                </>
            )}
        </motion.div>
    );
};

export default WishlistTab;