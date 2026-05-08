import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import ProductCard from '../components/ProductCard';
import Breadcrumbs from '../components/Breadcrumbs';
import CategoriesSwiper from '../components/CategoriesSwiper';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getAllBrandsAsync, getBrandWithProductsAsync } from '../store/slices/brandSlice';
import CategoriesSwiperLoading from "../components/CategoriesSwiperLoading"
import ShopLoading from "../components/ShopLoading"
import { getAllBannersImagesAsync } from '../store/slices/bannerSlice';
import Banner from '../components/Banner';
import BannerSkeleton from '../components/BannerSkeleton';
import { Helmet } from 'react-helmet';
const BrandProducts = () => {
    const { id } = useParams();
    const dispatch = useDispatch()
    const { token } = useSelector((state) => state.auth)
    const brandState = useSelector((state) => state.brand)
    const favState = useSelector((state) => state.favorite)
    const cartState = useSelector((state) => state.cart);
    const { cart } = cartState
    const { brands, brandWithProducts, isLoading } = brandState
    const { bannerImages, isLoading: bannerLoading } = useSelector((state) => state.banner);
    const brandBanner = bannerImages?.find(banner => banner.name === 'brand') || { images: [] };
    useEffect(() => {
        dispatch(getBrandWithProductsAsync({ token, id }))
    }, [id, token, dispatch])
    useEffect(() => {
        dispatch(getAllBrandsAsync({ token, params: { pageSize: 100 } }))
        dispatch(getAllBannersImagesAsync({ token }))
    }, [token, dispatch])
    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            <Helmet>
                <title>{brandWithProducts?.name ? `${brandWithProducts.name} | المتجر` : "المتجر"}</title>
                <meta name="description" content={brandWithProducts?.description || `اكتشف منتجات ${brandWithProducts?.name || "المتجر"} في موقعنا`} />
                <meta property="og:title" content={brandWithProducts?.name || "المتجر"} />
                <meta property="og:description" content={brandWithProducts?.description || "تسوق أفضل المنتجات من ماركات مميزة"} />
                <meta property="og:type" content="website" />
            </Helmet>
            <Breadcrumbs
                items={[
                    { label: "الرئيسية", href: "/" },
                    { label: "المتجر", href: "/shop" },
                    { label: brandWithProducts?.name || "التصنيف", href: `/brand/${id}` },
                ]}
                className="mb-6"
            />

            {bannerLoading ? <BannerSkeleton /> : (
                brandBanner.images.length > 0 && (
                    <div className="mb-6">
                        <Banner banner={brandBanner} />
                    </div>
                )
            )}

            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold mb-4">
                    {brandWithProducts?.name || "التصنيف"}
                </h1>
            </div>

            <div className="mb-8">
                {isLoading ? <CategoriesSwiperLoading /> : <CategoriesSwiper categories={brands} link='brand' />}
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div className="text-sm text-light-600">
                    {brandWithProducts?.products?.length} منتج في هذا التصنيف
                </div>
            </div>

            {isLoading ?
                <ShopLoading /> :
                <>
                    {brandWithProducts?.products?.length === 0 ? (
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
                            {brandWithProducts?.products?.map(product => (
                                <ProductCard key={product.id} product={product} userFavorites={favState?.userFavorites} cartProducts={cart?.userFavorites} />
                            ))}
                        </div>
                    )}
                </>
            }
        </div>
    );
};

export default BrandProducts;