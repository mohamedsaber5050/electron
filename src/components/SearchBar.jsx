// src/components/SearchBar.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { getAllProductsAsync } from '../store/slices/productSlice';
import { debounce } from 'lodash';
import DefaultProductImage from "../assets/no-image.png";
import { renderPrice } from '../utils/renderPrice';
import { LazyLoadImage } from "react-lazy-load-image-component";

const SearchBar = () => {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchRef = useRef(null);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const productState = useSelector((state) => state.product);
    const { token } = useSelector((state) => state.auth);

    const suggestions = productState?.products || [];

    // Debounced search function
    const debouncedSearch = useCallback(debounce((searchTerm) => {
        if (searchTerm.trim().length > 2) {
            dispatch(getAllProductsAsync({
                token,
                params: {
                    search: searchTerm,
                    pageSize: 5 // Limit to 5 suggestions
                }
            }));
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    }, 500), [dispatch, token]);

    // Handle query changes with debounce
    useEffect(() => {
        if (query.trim().length === 0) {
            setShowSuggestions(false);
            return;
        }

        debouncedSearch(query);

        // Cleanup debounce on unmount
        return () => debouncedSearch.cancel();
    }, [query, debouncedSearch]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setIsFocused(false);
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) {
            navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
            setQuery('');
            setIsFocused(false);
            setShowSuggestions(false);
        }
    };

    const handleSuggestionClick = (product) => {
        navigate(`/product/${product.id}`);
        setQuery('');
        setIsFocused(false);
        setShowSuggestions(false);
    };

    const handleViewAllResults = () => {
        navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
        setQuery('');
        setIsFocused(false);
        setShowSuggestions(false);
    };

    return (
        <div className="relative w-full" ref={searchRef}>
            <form onSubmit={handleSearch}>
                <div className="relative">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="ابحث عن منتجات..."
                        className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onFocus={() => setIsFocused(true)}
                        aria-label="بحث عن المنتجات"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setShowSuggestions(false);
                            }}
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            aria-label="مسح البحث"
                        >
                            <FaTimes />
                        </button>
                    )}
                    <button
                        type="submit"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        aria-label="ابحث"
                    >
                        <FaSearch />
                    </button>
                </div>
            </form>

            <AnimatePresence>
                {isFocused && showSuggestions && suggestions.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-88 overflow-y-auto"
                    >
                        <ul className="py-2">
                            {suggestions.map((product) => (
                                <li key={product.id}>
                                    <button
                                        onClick={() => handleSuggestionClick(product)}
                                        className="w-full text-right px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <LazyLoadImage
                                            src={`https://graduation-project-saif.runasp.net/${product.imageUrl}`}
                                            alt={product.name}
                                            className="w-10 h-10 object-contain rounded mr-3"
                                            onError={(e) => e.target.src = DefaultProductImage}
                                        />
                                        <div className="flex-1">
                                            <h4 className="font-medium text-gray-800">{product.name}</h4>
                                            <p className="text-xs text-gray-500">{product.categoryName || "Category"}</p>
                                        </div>
                                        <span className="font-bold text-primary-600">
                                            {renderPrice(product.discountedPrice || product.price)}
                                        </span>
                                    </button>
                                </li>
                            ))}
                            <li className="border-t border-gray-100">
                                <button
                                    onClick={handleViewAllResults}
                                    className="w-full text-right px-4 py-2 hover:bg-gray-100 text-blue-600 font-medium flex items-center justify-between"
                                >
                                    <span>عرض جميع النتائج لـ "{query}"</span>
                                    <FaSearch className="ml-2" />
                                </button>
                            </li>
                        </ul>
                    </motion.div>
                )}

                {isFocused && query.length > 0 && query.length <= 2 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 p-4 text-center"
                    >
                        <p className="text-gray-500">اكتب 3 أحرف على الأقل للبحث</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SearchBar;