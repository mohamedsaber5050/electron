import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaShoppingCart, FaSearch, FaBars, FaTimes, FaHeart } from "react-icons/fa";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";
import logo from "./../assets/logo.png";
import AuthModal from "./auth/AuthModal";
import SearchBar from "./SearchBar";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/slices/authSlice";
import { GetUserFavorites } from "../store/slices/favoriteSlice";
import { GetUserCart } from "../store/slices/cartSlice";
import { getAllCategoriesAsync } from "../store/slices/categorySlice";

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
    const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const dispatch = useDispatch();
    const state = useSelector((state) => state.auth);
    const favState = useSelector((state) => state.favorite);
    const cartState = useSelector((state) => state.cart);
    const catState = useSelector((state) => state.category);
    const categories = catState.categories;

    const { isAuthenticated, role } = state;
    const navigate = useNavigate();
    const navbarRef = useRef(null);

    // Animation variants
    const dropdownVariants = {
        hidden: { opacity: 0, y: -10 },
        visible: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 }
    };

    const modalVariants = {
        hidden: { opacity: 0, y: -20 },
        visible: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -20 }
    };

    useEffect(() => {
        if (state?.token) {
            dispatch(GetUserFavorites({ token: state.token }));
            dispatch(GetUserCart({ token: state.token }));
        }
        dispatch(getAllCategoriesAsync({ token: state.token }));
    }, [state.token, dispatch]);

    // Handle scroll behavior
    // useEffect(() => {
    //     const handleScroll = () => {
    //         const currentScrollY = window.scrollY;

    //         if (currentScrollY < 100) {
    //             setIsVisible(true);
    //         } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
    //             setIsVisible(false);
    //         } else {
    //             setIsVisible(true);
    //         }

    //         setLastScrollY(currentScrollY);
    //     };

    //     window.addEventListener("scroll", handleScroll);
    //     return () => window.removeEventListener("scroll", handleScroll);
    // }, [lastScrollY]);

    // Navbar.js - Optimize scroll handler
    useEffect(() => {
        let ticking = false;

        const handleScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const currentScrollY = window.scrollY;

                    if (currentScrollY < 100) {
                        setIsVisible(true);
                    } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
                        setIsVisible(false);
                    } else {
                        setIsVisible(true);
                    }

                    setLastScrollY(currentScrollY);
                    ticking = false;
                });

                ticking = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    // Handle logout
    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
        setIsUserDropdownOpen(false);
    };

    return (
        <nav
            ref={navbarRef}
            className={`bg-white shadow-md font-cairo fixed w-full top-0 z-50 transition-transform duration-300 ${isVisible ? "translate-y-0" : "-translate-y-full"}`}
        >
            <div className="container mx-auto px-4">
                {/* Main Navbar */}
                <div className="flex justify-between items-center h-16">
                    {/* Logo and Mobile Menu Button */}
                    <div className="flex items-center">
                        <div className="shrink-0 flex justify-center items-center gap-1">
                            <Link to="/" className="flex justify-center items-center gap-1">
                                <img className="h-12 w-auto" src={logo} alt="Logo" />
                            </Link>
                        </div>
                    </div>

                    {/* Search Bar - Desktop */}
                    <div className="flex-1 max-w-md mx-4 hidden lg:block">
                        <SearchBar />
                    </div>

                    {/* Desktop Navigation Items */}
                    <div className="hidden lg:flex items-center gap-4">
                        {role === "Admin" && (
                            <Link
                                to="/dashboard"
                                className="text-light-900 font-bold hover:text-primary-500 px-3 py-2 rounded-md text-sm transition-colors duration-200"
                            >
                                لوحة التحكم
                            </Link>
                        )}
                        <Link
                            to="/"
                            className="text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                        >
                            الرئيسية
                        </Link>
                        <Link
                            to="/shop"
                            className="text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                        >
                            المتجر
                        </Link>
                        {/* Categories Dropdown */}
                        <div className="relative">
                            <button
                                onMouseEnter={() => setIsCategoriesDropdownOpen(true)}
                                onMouseLeave={() => setIsCategoriesDropdownOpen(false)}
                                className="text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center gap-1"
                            >
                                الفئات
                                {isCategoriesDropdownOpen ? <IoIosArrowUp /> : <IoIosArrowDown />}
                            </button>
                            <AnimatePresence>
                                {isCategoriesDropdownOpen && (
                                    <motion.div
                                        initial="hidden"
                                        animate="visible"
                                        exit="exit"
                                        variants={dropdownVariants}
                                        transition={{ duration: 0.2 }}
                                        className="absolute end-0 z-20 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-primary-200"
                                        onMouseEnter={() => setIsCategoriesDropdownOpen(true)}
                                        onMouseLeave={() => setIsCategoriesDropdownOpen(false)}
                                    >
                                        <div className="py-1">
                                            {categories?.length > 0 ? (
                                                categories.slice(0, 10).map((category) => (
                                                    <Link
                                                        key={category.id}
                                                        to={`/category/${category.id}`}
                                                        className="block px-4 py-2 text-sm text-light-700 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                        onClick={() => setIsCategoriesDropdownOpen(false)}
                                                    >
                                                        {category.name}
                                                    </Link>
                                                ))
                                            ) : (
                                                <div className="px-4 py-2 text-sm text-light-700">
                                                    لا توجد فئات
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <Link
                            to="/contact"
                            className="text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                        >
                            تواصل معنا
                        </Link>

                        {/* Conditionally render Wishlist and Cart Icons */}
                        {isAuthenticated && (
                            <>
                                <div className="relative">
                                    <Link
                                        to="/wishlist"
                                        className="text-light-700 hover:text-primary-500 block p-3 rounded-full transition-colors duration-200"
                                        aria-label="Wishlist"
                                    >
                                        <FaHeart className="h-5 w-5" />
                                        {favState?.userFavorites?.length ? (
                                            <span className="absolute top-0 -end-1 bg-danger-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                                                {favState?.userFavorites?.length}
                                            </span>
                                        ) : null}
                                    </Link>
                                </div>

                                <div className="relative">
                                    <Link
                                        to="/cart"
                                        className="text-light-700 hover:text-primary-500 block p-3 rounded-full transition-colors duration-200"
                                        aria-label="Cart"
                                    >
                                        <FaShoppingCart className="h-5 w-5" />
                                        {cartState.cartProducts?.length ? (
                                            <span className="absolute top-0 -end-1 bg-primary-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                                                {cartState.cartProducts?.length}
                                            </span>
                                        ) : null}
                                    </Link>
                                </div>
                            </>
                        )}

                        {/* Conditional rendering based on authentication */}
                        {isAuthenticated ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                                    className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-600 hover:bg-primary-200 transition-colors"
                                    aria-expanded={isUserDropdownOpen}
                                    aria-haspopup="true"
                                >
                                    <FaUser />
                                </button>
                                <AnimatePresence>
                                    {isUserDropdownOpen && (
                                        <motion.div
                                            initial="hidden"
                                            animate="visible"
                                            exit="exit"
                                            variants={dropdownVariants}
                                            transition={{ duration: 0.2 }}
                                            className="absolute end-0 z-20 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-primary-200"
                                            onMouseLeave={() => setIsUserDropdownOpen(false)}
                                        >
                                            <div className="py-1">
                                                <Link
                                                    to="/profile"
                                                    className="block px-4 py-2 text-sm text-light-700 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                    onClick={() => setIsUserDropdownOpen(false)}
                                                >
                                                    الملف الشخصي
                                                </Link>
                                                <Link
                                                    to="/my-orders"
                                                    className="block px-4 py-2 text-sm text-light-700 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                    onClick={() => setIsUserDropdownOpen(false)}
                                                >
                                                    طلباتي
                                                </Link>
                                                <button
                                                    onClick={handleLogout}
                                                    className="block w-full text-start px-4 py-2 text-sm text-danger-500 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                >
                                                    تسجيل خروج
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <AuthModal />
                        )}
                    </div>

                    {/* Mobile Icons */}
                    <div className="lg:hidden flex items-center gap-3">
                        <button
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            className="text-light-700 hover:text-primary-500 p-2 rounded-full transition-colors duration-200"
                            aria-label="Search"
                        >
                            <FaSearch className="h-5 w-5" />
                        </button>

                        {isAuthenticated && (
                            <>
                                <div className="relative">
                                    <Link
                                        to="/wishlist"
                                        className="text-light-700 hover:text-primary-500 block p-3 rounded-full transition-colors duration-200"
                                        aria-label="Wishlist"
                                    >
                                        <FaHeart className="h-5 w-5" />
                                        {favState?.userFavorites?.length ? (
                                            <span className="absolute top-0 -end-1 bg-danger-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                                                {favState?.userFavorites?.length}
                                            </span>
                                        ) : null}
                                    </Link>
                                </div>

                                <div className="relative">
                                    <Link
                                        to="/cart"
                                        className="text-light-700 hover:text-primary-500 block p-2 rounded-full transition-colors duration-200"
                                        aria-label="Cart"
                                    >
                                        <FaShoppingCart className="h-5 w-5" />
                                        {cartState.cartProducts?.length ? (
                                            <span className="absolute top-0 -end-1 bg-primary-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                                                {cartState.cartProducts?.length}
                                            </span>
                                        ) : null}
                                    </Link>
                                </div>
                            </>
                        )}

                        {isAuthenticated ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                                    className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-600 hover:bg-primary-200 transition-colors"
                                    aria-expanded={isUserDropdownOpen}
                                    aria-haspopup="true"
                                >
                                    <FaUser />
                                </button>
                                <AnimatePresence>
                                    {isUserDropdownOpen && (
                                        <motion.div
                                            initial="hidden"
                                            animate="visible"
                                            exit="exit"
                                            variants={dropdownVariants}
                                            transition={{ duration: 0.2 }}
                                            className="absolute end-0 z-20 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-primary-200"
                                            onMouseLeave={() => setIsUserDropdownOpen(false)}
                                        >
                                            <div className="py-1">
                                                <Link
                                                    to="/profile"
                                                    className="block px-4 py-2 text-sm text-light-700 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                    onClick={() => setIsUserDropdownOpen(false)}
                                                >
                                                    الملف الشخصي
                                                </Link>
                                                <Link
                                                    to="/my-orders"
                                                    className="block px-4 py-2 text-sm text-light-700 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                    onClick={() => setIsUserDropdownOpen(false)}
                                                >
                                                    طلباتي
                                                </Link>
                                                <button
                                                    onClick={handleLogout}
                                                    className="block w-full text-start px-4 py-2 text-sm text-danger-500 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                >
                                                    تسجيل خروج
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <AuthModal />
                        )}

                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-light-700 hover:text-primary-500 p-1 rounded-md transition-colors duration-200"
                            aria-expanded={isMenuOpen}
                            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                        >
                            {isMenuOpen ? <FaTimes className="h-6 w-6" /> : <FaBars className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`lg:hidden bg-white border-t border-light-200 overflow-hidden transition-all duration-300 ease-in-out ${isMenuOpen ? 'max-h-screen' : 'max-h-0'}`}>
                <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                    {role === "Admin" && (
                        <Link
                            to="/dashboard"
                            onClick={() => setIsMenuOpen(false)}
                            className="block text-light-900 font-bold hover:text-primary-500 px-3 py-2 rounded-md text-sm transition-colors duration-200"
                        >
                            لوحة التحكم
                        </Link>
                    )}
                    <Link
                        to="/"
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                    >
                        الرئيسية
                    </Link>
                    <Link
                        to="/shop"
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                    >
                        المتجر
                    </Link>
                    <div className="relative">
                        <button
                            onClick={() => setIsCategoriesDropdownOpen(!isCategoriesDropdownOpen)}
                            className="block text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 w-full text-right flex items-center gap-1"
                        >
                            الفئات
                            {isCategoriesDropdownOpen ? <IoIosArrowUp /> : <IoIosArrowDown />}
                        </button>
                        <AnimatePresence>
                            {isCategoriesDropdownOpen && (
                                <motion.div
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                    variants={dropdownVariants}
                                    transition={{ duration: 0.2 }}
                                    className="px-4 py-2"
                                >
                                    {categories?.length > 0 ? (
                                        categories.map((category) => (
                                            <Link
                                                key={category.id}
                                                to={`/category/${category.id}`}
                                                className="block px-4 py-2 text-sm text-light-700 hover:bg-primary-500 hover:text-white transition-colors duration-200"
                                                onClick={() => {
                                                    setIsCategoriesDropdownOpen(false);
                                                    setIsMenuOpen(false);
                                                }}
                                            >
                                                {category.name}
                                            </Link>
                                        ))
                                    ) : (
                                        <div className="px-4 py-2 text-sm text-light-700">
                                            لا توجد فئات
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    <Link
                        to="/contact"
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-light-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                    >
                        تواصل معنا
                    </Link>
                </div>
            </div>

            {isSearchOpen && (
                <div className="lg:hidden p-4 bg-white border-t border-gray-200">
                    <SearchBar />
                </div>
            )}
        </nav>
    );
};

export default Navbar;