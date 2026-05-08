import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import ProductCard from '../components/ProductCard';
import Breadcrumbs from '../components/Breadcrumbs';
import CategoriesSwiper from '../components/CategoriesSwiper';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getAllCategoriesAsync, getCategoryProductsAsync } from '../store/slices/categorySlice';
import CategoriesSwiperLoading from "./../components/CategoriesSwiperLoading"
import ShopLoading from "./../components/ShopLoading"
import { getAllBannersImagesAsync } from '../store/slices/bannerSlice';
import Banner from '../components/Banner';
import BannerSkeleton from '../components/BannerSkeleton';
const CategoryProducts = () => {
    const { id } = useParams();
    const dispatch = useDispatch()
    const { token } = useSelector((state) => state.auth)
    const catState = useSelector((state) => state.category)
    const favState = useSelector((state) => state.favorite)
    const { categories, categoryWithProducts, isLoading } = catState
    const cartState = useSelector((state) => state.cart);
    const { bannerImages, isLoading: bannerLoading } = useSelector((state) => state.banner);
    const categoryBanner = bannerImages?.find(banner => banner.name === 'category') || { images: [] };
    useEffect(() => {
        dispatch(getCategoryProductsAsync({ token, id }))
    }, [id, token, dispatch])

    useEffect(() => {
        dispatch(getAllCategoriesAsync({ token, params: { pageSize: 100 } }))
        dispatch(getAllBannersImagesAsync({ token }))
    }, [token, dispatch])
    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            <Breadcrumbs
                items={[
                    { label: "الرئيسية", href: "/" },
                    { label: "المتجر", href: "/shop" },
                    { label: categoryWithProducts?.name || "التصنيف", href: `/category/${id}` },
                ]}
                className="mb-6"
            />
            {bannerLoading ? <BannerSkeleton /> : (
                categoryBanner.images.length > 0 && (
                    <div className="mb-6">
                        <Banner banner={categoryBanner} />
                    </div>
                )
            )}

            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold mb-4">
                    {categoryWithProducts?.name || "التصنيف"}
                </h1>
                {categoryWithProducts?.description && (
                    <p className="text-light-600 max-w-3xl">{categoryWithProducts.description}</p>
                )}
            </div>

            <div className="mb-8">
                {isLoading ? <CategoriesSwiperLoading /> : <CategoriesSwiper categories={categories} />}            {/* Other sections... */}
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div className="text-sm text-light-600">
                    {categoryWithProducts?.products?.length} منتج في هذا التصنيف
                </div>
            </div>

            {isLoading ?
                <ShopLoading /> :
                <>
                    {categoryWithProducts?.products?.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                            <h2 className="text-xl font-medium text-light-700 mb-4">لا توجد منتجات في هذا التصنيف</h2>
                            <Link
                                to="/shop"
                                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg inline-block"
                            >
                                تصفح المتجر
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {categoryWithProducts?.products?.map(product => (
                                <ProductCard key={product.id} product={product} userFavorites={favState?.userFavorites} cartProducts={cartState.cartProducts} />
                            ))}
                        </div>
                    )}
                </>
            }
        </div>
    );
};

export default CategoryProducts;