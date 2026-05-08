import CategoriesSwiper from '../components/CategoriesSwiper';
import Banner from '../components/Banner';
import ProductCard from '../components/ProductCard';
import HelpServices from '../components/HelpServices';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getAllProductsAsync, getDiscountedProductsAsync } from '../store/slices/productSlice';
import { getAllCategoriesAsync } from '../store/slices/categorySlice';
import CategoriesSwiperLoading from '../components/CategoriesSwiperLoading';
import HomeProductsLoading from '../components/HomeProductsLoading';
import { getAllBrandsAsync } from '../store/slices/brandSlice';
import { getAllBannersImagesAsync } from '../store/slices/bannerSlice';
import { Link } from 'react-router-dom';
import BannerSkeleton from '../components/BannerSkeleton';
import { Helmet } from 'react-helmet';
const Home = () => {
    const dispatch = useDispatch()
    const state = useSelector((state) => state.product)
    const catState = useSelector((state) => state.category)
    const brandState = useSelector((state) => state.brand)
    const authState = useSelector((state) => state.auth)
    const favState = useSelector((state) => state.favorite)
    const cartState = useSelector((state) => state.cart);
    const { isLoading, products, offerProducts } = state
    const { categories } = catState
    const { brands } = brandState
    const catsLoading = catState.isLoading
    const brandsLoading = brandState.isLoading
    const { bannerImages, isLoading: bannerLoading } = useSelector((state) => state.banner);
    // useEffect(() => {
    //     dispatch(getAllProductsAsync({ token: authState.token, params: { pageSize: 20, SortField: "createAt", SortDescending: true } }))
    //     dispatch(getDiscountedProductsAsync({ token: authState.token, params: { pageSize: 10, SortField: "createAt", SortDescending: true } }))
    //     dispatch(getAllCategoriesAsync({ token: authState.token, params: { pageSize: 100 } }))
    //     dispatch(getAllBrandsAsync({ token: authState.token, params: { pageSize: 100 } }))
    //     dispatch(getAllBannersImagesAsync({ token: authState.token, params: { pageSize: 100 } }))
    // }, [authState.token, dispatch])
    // Home.js - Load only essential data initially
    useEffect(() => {
        dispatch(getAllProductsAsync({
            token: authState.token,
            params: { pageSize: 30, SortField: "createAt", SortDescending: true }
        }));
        dispatch(getAllCategoriesAsync({
            token: authState.token,
            params: { pageSize: 50 }
        }));
        dispatch(getAllBannersImagesAsync({
            token: authState.token,
            params: { pageSize: 5 }
        }));

        // Load additional data after initial render or when needed
        const loadAdditionalData = setTimeout(() => {
            dispatch(getDiscountedProductsAsync({
                token: authState.token,
                params: { pageSize: 50, SortField: "createAt", SortDescending: true }
            }));
            dispatch(getAllBrandsAsync({
                token: authState.token,
                params: { pageSize: 20 }
            }));
        }, 1000);

        return () => clearTimeout(loadAdditionalData);
    }, [authState.token, dispatch]);

    const topHomeBanner = bannerImages?.find(banner => banner.name === 'home1') || { images: [] };
    const bottomHomeBanner = bannerImages?.find(banner => banner.name === 'home2') || { images: [] };

    return (
        <div className="container px-4 mx-auto">
            <Helmet>
                <title>Electron | الصفحة الرئيسية</title>
                <meta
                    name="description"
                    content="اكتشف أحدث المنتجات، العروض، العلامات التجارية والفئات المميزة في Electron. تسوق الآن واستمتع بخدماتنا الموثوقة."
                />
                <meta property="og:title" content="Electron - الصفحة الرئيسية" />
                <meta
                    property="og:description"
                    content="تسوق أحدث المنتجات والعروض المميزة من Electron مع أفضل العلامات التجارية والفئات."
                />
                <meta property="og:type" content="website" />
            </Helmet>

            {bannerLoading ? <BannerSkeleton /> : (
                <Banner banner={topHomeBanner} />
            )}
            <section className='categories'>
                <div className="flex items-center justify-start mt-8">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold">الفئات و التصنيفات</h2>
                </div>
                {catsLoading ? <CategoriesSwiperLoading /> : <CategoriesSwiper categories={categories} link='category' />}
            </section>
            {offerProducts.length ? <section className="products">
                <div className="flex items-center justify-start mb-4">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold"> العروض و الخصومات </h2>
                </div>
                {isLoading ?
                    <HomeProductsLoading />
                    :
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                            {offerProducts.map((product, i) => (
                                <ProductCard
                                    key={i}
                                    product={product}
                                    userFavorites={favState.userFavorites}
                                    cartProducts={cartState.cartProducts}
                                />
                            ))}
                        </div>
                        <div className='flex mt-8 justify-center'>
                            <Link
                                to="/offers"
                                className='px-12 py-3 rounded-md duration-300 bg-primary-600 border border-primary-600 text-white font-bold hover:bg-primary-700 hover:text-white'
                            >
                                عرض المزيد
                            </Link>
                        </div>
                    </>
                }
            </section> : null}
            {bannerLoading ? <BannerSkeleton /> : (
                <Banner banner={bottomHomeBanner} />
            )}
            <section className='brands'>
                <div className="flex items-center justify-start mt-8">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold">العلامات التجارية</h2>
                </div>
                {brandsLoading ? <CategoriesSwiperLoading /> : <CategoriesSwiper categories={brands} link='brand' />}
            </section>

            <section className='products'>
                <div className="flex items-center justify-start mt-8">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-4">المنتجات</h2>
                </div>
                {isLoading ?
                    <HomeProductsLoading />
                    :
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                            {products.map((product, i) => (
                                <ProductCard
                                    key={i}
                                    product={product}
                                    userFavorites={favState.userFavorites}
                                    cartProducts={cartState.cartProducts}
                                />
                            ))}
                        </div>
                        <div className='flex mt-8 justify-center'>
                            <Link
                                to="/shop"
                                className='px-12 py-3 rounded-md duration-300 bg-primary-600 border border-primary-600 text-white font-bold hover:bg-primary-700 hover:text-white'
                            >
                                عرض المزيد
                            </Link>
                        </div>
                    </>
                }
            </section>
            <HelpServices />
        </div>
    );
}

export default Home