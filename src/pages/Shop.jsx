import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaTh, FaThList, FaFilter, FaStar, FaStarHalfAlt, FaRegHeart, FaShoppingCart, FaTimes } from 'react-icons/fa';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import Breadcrumbs from '../components/Breadcrumbs';
import LoadingPage from './Loading';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { getAllBrandsAsync } from '../store/slices/brandSlice';
import { getAllCategoriesAsync } from '../store/slices/categorySlice';
import { getAllProductsAsync } from '../store/slices/productSlice';
import ShopLoading from '../components/ShopLoading';
import Pagination from '../components/Pagination';
import { Helmet } from 'react-helmet';

const ShopPage = () => {
    const [viewMode, setViewMode] = useState('grid');
    const [searchParams, setSearchParams] = useSearchParams();
    const searchQuery = searchParams.get('q');

    const [params, setParams] = useState({
        search: searchQuery || null,
        sortField: null,
        sortDescending: false,
        categoryId: null,
        brandId: null,
        pageNumber: 1,
        pageSize: 8,
        skip: 0,
    });
    const [showFilters, setShowFilters] = useState(false);
    const [priceRange, setPriceRange] = useState([0, 500]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedBrands, setSelectedBrands] = useState([]);
    const [sortOption, setSortOption] = useState('default');
    const [showAllCategories, setShowAllCategories] = useState(false);
    const [showAllBrands, setShowAllBrands] = useState(false);

    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth)
    const productState = useSelector((state) => state.product)
    const brandState = useSelector((state) => state.brand)
    const categoryState = useSelector((state) => state.category)

    // Extract data properly from redux state
    const products = productState.products || []
    const { pageNumber, pageSize, totalCount } = productState.paginationData || {}
    const brands = brandState.brands || []
    const categories = categoryState.categories || []
    const favState = useSelector((state) => state.favorite)
    const cartState = useSelector((state) => state.cart);

    // Calculate total pages for pagination
    const totalPages = Math.ceil(totalCount / pageSize) || 1;

    useEffect(() => {
        dispatch(getAllBrandsAsync({ token }))
        dispatch(getAllCategoriesAsync({ token }))
    }, [dispatch, token])

    // Fetch products whenever params change
    useEffect(() => {
        dispatch(getAllProductsAsync({ token, params }))
    }, [dispatch, token, params])

    // Update search when URL changes
    useEffect(() => {
        const query = searchParams.get('q');
        setParams(prev => ({
            ...prev,
            search: query || null,
            pageNumber: 1
        }));
    }, [searchParams]);

    // Handle filter changes
    const handleCategoryChange = (categoryId) => {
        setSelectedCategories([categoryId]);

        setParams(prev => ({
            ...prev,
            categoryId,
            pageNumber: 1
        }));
    };

    const handleBrandChange = (brandId) => {
        setSelectedBrands([brandId]);
        setParams(prev => ({
            ...prev,
            brandId,
            pageNumber: 1
        }));
    };

    // Handle page size change
    const handlePageSizeChange = (e) => {
        const newPageSize = parseInt(e.target.value);
        setParams(prev => ({
            ...prev,
            pageSize: newPageSize,
            pageNumber: 1 // Reset to first page when page size changes
        }));
    };

    // Handle sorting
    const handleSortChange = (e) => {
        const value = e.target.value;
        setSortOption(value);

        let sortField = null;
        let sortDescending = false;

        switch (value) {
            case 'price-low':
                sortField = 'price';
                sortDescending = false;
                break;
            case 'price-high':
                sortField = 'price';
                sortDescending = true;
                break;
            case 'rating':
                sortField = 'mainRating';
                sortDescending = true;
                break;
            case 'newest':
                sortField = 'createdAt';
                sortDescending = true;
                break;
            default:
                sortField = null;
                sortDescending = false;
        }

        setParams(prev => ({
            ...prev,
            sortField,
            sortDescending,
            pageNumber: 1 // Reset to first page when sort changes
        }));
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

    const resetFilters = () => {
        setSelectedCategories([]);
        setSelectedBrands([]);
        setPriceRange([0, 500]);
        setSortOption('default');
        setParams({
            search: null,
            sortField: null,
            sortDescending: false,
            categoryId: null,
            brandId: null,
            pageNumber: 1,
            pageSize: 8,
        });
    };

    if (productState.isLoading || brandState.isLoading || categoryState.isLoading) {
        return <ShopLoading />;
    }

    return (
        <div className="container mx-auto px-4 py-8 font-cairo" style={{ color: 'var(--color-light-900)' }}>
            <Helmet>
                <title>
                    {params?.search
                        ? `نتائج البحث عن "${params.search}" | Electron`
                        : "المتجر | Electron"}
                </title>
                <meta
                    name="description"
                    content={params?.search
                        ? `تصفح نتائج البحث عن "${params.search}" في متجر Electron.`
                        : "تسوق أحدث المنتجات والعلامات التجارية من متجر Electron مع خيارات متعددة للفلاتر والترتيب."}
                />
                <meta property="og:title" content="المتجر - Electron" />
                <meta
                    property="og:description"
                    content="اكتشف تشكيلتنا الواسعة من المنتجات، مع خيارات بحث وفلاتر لتسهيل التسوق."
                />
                <meta property="og:type" content="website" />
            </Helmet>

            <Breadcrumbs
                items={[
                    { label: "الرئيسية", href: "/" },
                    { label: "المتجر", href: "/shop" },
                ]}
                className="mb-6"
            />
            {params.search && (
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-semibold">
                        نتائج البحث عن: "{params.search}"
                    </h2>
                    <button
                        onClick={() => {
                            setParams(prev => ({ ...prev, search: null }));
                            searchParams.delete('q');
                            setSearchParams(searchParams);
                        }}
                        className="text-danger-500 hover:text-danger-700 flex items-center"
                    >
                        <FaTimes className="ml-1" /> مسح البحث
                    </button>
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-0">المتجر</h1>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:flex-none md:w-48">
                        <select
                            value={sortOption}
                            onChange={handleSortChange}
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 appearance-none"
                            style={{
                                borderColor: 'var(--color-light-300)',
                                backgroundColor: 'var(--color-light-50)',
                                focusRingColor: 'var(--color-primary-500)'
                            }}
                        >
                            <option value="default">ترتيب حسب</option>
                            <option value="price-low">السعر: من الأقل للأعلى</option>
                            <option value="price-high">السعر: من الأعلى للأقل</option>
                            <option value="rating">التقييمات</option>
                            <option value="newest">الأحدث</option>
                        </select>
                    </div>
                    
                    {/* Page Size Selector */}
                    <div className="relative flex-1 md:flex-none md:w-32">
                        <select
                            value={params.pageSize}
                            onChange={handlePageSizeChange}
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 appearance-none"
                            style={{
                                borderColor: 'var(--color-light-300)',
                                backgroundColor: 'var(--color-light-50)',
                                focusRingColor: 'var(--color-primary-500)'
                            }}
                        >
                            <option value="8">8 لكل صفحة</option>
                            <option value="16">16 لكل صفحة</option>
                            <option value="24">24 لكل صفحة</option>
                            <option value="32">32 لكل صفحة</option>
                        </select>
                    </div>

                    <div className="flex rounded-lg overflow-hidden" style={{ backgroundColor: 'var(--color-light-200)' }}>
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 ${viewMode === 'grid' ? 'text-white' : 'text-gray-600'}`}
                            style={{ backgroundColor: viewMode === 'grid' ? 'var(--color-primary-500)' : 'transparent' }}
                            aria-label="Grid view"
                        >
                            <FaTh />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 ${viewMode === 'list' ? 'text-white' : 'text-gray-600'}`}
                            style={{ backgroundColor: viewMode === 'list' ? 'var(--color-primary-500)' : 'transparent' }}
                            aria-label="List view"
                        >
                            <FaThList />
                        </button>
                    </div>

                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="md:hidden flex items-center gap-2 px-4 py-2 rounded-lg"
                        style={{
                            backgroundColor: 'var(--color-primary-500)',
                            color: 'var(--color-light-50)'
                        }}
                    >
                        <FaFilter />
                        <span>الفلاتر</span>
                    </button>
                </div>
            </div>

            <div className="flex min-h-[90vh] flex-col md:flex-row gap-8">
                <motion.div
                    initial={{ x: 300, opacity: 0 }}
                    animate={{
                        x: showFilters || window.innerWidth >= 768 ? 0 : 300,
                        opacity: showFilters || window.innerWidth >= 768 ? 1 : 0
                    }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className={`w-64 p-6 rounded-lg shadow-sm border border-light-400 ${showFilters ? 'fixed md:static inset-0 z-50 overflow-y-auto' : 'hidden md:block'}`}
                    style={{ backgroundColor: 'var(--color-light-50)' }}
                >
                    <div className="relative h-full">
                        <h3 className="font-bold mb-4 flex justify-between items-center">
                            <span>الفلاتر</span>
                            <button
                                onClick={resetFilters}
                                className="text-sm"
                                style={{ color: 'var(--color-primary-600)' }}
                            >
                                مسح الكل
                            </button>
                        </h3>

                        <div className="space-y-6">
                            <div>
                                <h4 className="font-medium mb-3" style={{ color: 'var(--color-light-700)' }}>الفئات</h4>
                                <div className="space-y-2">
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            name="category"
                                            checked={selectedCategories.length === 0}
                                            onChange={() => handleCategoryChange(null)}
                                            className="rounded ml-2"
                                        />
                                        <span style={{ color: 'var(--color-light-600)' }}>الكل</span>
                                    </label>

                                    {(showAllCategories ? categories : categories.slice(0, 5)).map(category => (
                                        <label key={category.id} className="flex items-center">
                                            <input
                                                type="radio"
                                                name="category"
                                                checked={selectedCategories.includes(category.id)}
                                                onChange={() => handleCategoryChange(category.id)}
                                                className="rounded ml-2"
                                                style={{ color: 'var(--color-primary-600)' }}
                                            />
                                            <span style={{ color: 'var(--color-light-600)' }}>{category.name}</span>
                                        </label>
                                    ))}
                                    {categories.length > 5 && (
                                        <button
                                            onClick={() => setShowAllCategories(prev => !prev)}
                                            className="text-sm mt-2"
                                            style={{ color: 'var(--color-primary-600)' }}
                                        >
                                            {showAllCategories ? 'عرض أقل' : 'عرض المزيد'}
                                        </button>
                                    )}
                                </div>
                            </div>


                            <div>
                                <h4 className="font-medium mb-3" style={{ color: 'var(--color-light-700)' }}>العلامات التجارية</h4>
                                <div className="space-y-2">
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            name="brand"
                                            checked={selectedBrands.length === 0}
                                            onChange={() => handleBrandChange(null)}
                                            className="rounded ml-2"
                                        />
                                        <span style={{ color: 'var(--color-light-600)' }}>الكل</span>
                                    </label>

                                    {(showAllBrands ? brands : brands.slice(0, 5)).map(brand => (
                                        <label key={brand.id} className="flex items-center">
                                            <input
                                                type="radio"
                                                name="brand"
                                                checked={selectedBrands.includes(brand.id)}
                                                onChange={() => handleBrandChange(brand.id)}
                                                className="rounded ml-2"
                                                style={{ color: 'var(--color-primary-600)' }}
                                            />
                                            <span style={{ color: 'var(--color-light-600)' }}>{brand.name}</span>
                                        </label>
                                    ))}
                                    {brands.length > 5 && (
                                        <button
                                            onClick={() => setShowAllBrands(prev => !prev)}
                                            className="text-sm mt-2"
                                            style={{ color: 'var(--color-primary-600)' }}
                                        >
                                            {showAllBrands ? 'عرض أقل' : 'عرض المزيد'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {showFilters && (
                            <button
                                onClick={() => setShowFilters(false)}
                                className="md:hidden absolute bottom-0 flex gap-1 justify-center items-center border border-light-600 w-full p-2 rounded-lg hover:text-danger-400 hover:border-danger-400 duration-200 text-sm"
                            >
                                إغلاق
                            </button>
                        )}
                    </div>

                </motion.div>

                <div className="flex-1">
                    {products.length === 0 ? (
                        <div className="text-center py-12 rounded-lg shadow-sm" style={{ backgroundColor: 'var(--color-light-50)' }}>
                            <h2 className="text-xl font-medium mb-2" style={{ color: 'var(--color-light-700)' }}>لا توجد منتجات</h2>
                            <p className="mb-6" style={{ color: 'var(--color-light-600)' }}>لم نتمكن من العثور على منتجات تطابق بحثك</p>
                            <button
                                onClick={resetFilters}
                                className="px-6 py-2 rounded-lg"
                                style={{
                                    backgroundColor: 'var(--color-primary-600)',
                                    color: 'var(--color-light-50)'
                                }}
                            >
                                عرض جميع المنتجات
                            </button>
                        </div>
                    ) : viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {products.map((product, index) => (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                >
                                    <ProductCard product={product} view={"grid"} userFavorites={favState.userFavorites} cartProducts={cartState.cartProducts} />
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {products.map((product, index) => (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                >
                                    <ProductCard product={product} view={"list"} userFavorites={favState.userFavorites} cartProducts={cartState.cartProducts} />
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {products.length > 0 && totalPages > 1 && (
                        <div className="mt-8 flex justify-center">
                            <Pagination
                                currentPage={pageNumber}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                                maxVisiblePages={3}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShopPage;