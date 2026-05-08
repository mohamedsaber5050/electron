// src/components/SkeletonLoader.jsx
import React from 'react';

const SkeletonLoader = ({ pageName = "product" }) => {
    // Product Details Page Skeleton
    if (pageName === "product") {
        return (
            <div className="container mx-auto px-4 py-8 animate-pulse">
                {/* Breadcrumb Skeleton */}
                <div className="mb-6 flex space-x-2">
                    <div className="h-4 w-20 bg-gray-300 rounded"></div>
                    <div className="h-4 w-4 bg-gray-300 rounded"></div>
                    <div className="h-4 w-24 bg-gray-300 rounded"></div>
                    <div className="h-4 w-4 bg-gray-300 rounded"></div>
                    <div className="h-4 w-32 bg-gray-300 rounded"></div>
                </div>

                <div className="grid md:grid-cols-5 gap-8 mb-12">
                    {/* Image Skeleton */}
                    <div className="md:col-span-2">
                        <div className="bg-gray-300 rounded-lg h-56 md:h-96 mb-4"></div>
                    </div>

                    {/* Product Info Skeleton */}
                    <div className="md:col-span-3 space-y-4">
                        <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-300 rounded w-1/2"></div>

                        <div className="p-4 bg-gray-100 rounded-lg">
                            <div className="h-6 bg-gray-300 rounded w-1/4 mb-2"></div>
                            <div className="h-4 bg-gray-300 rounded w-1/3"></div>
                        </div>

                        <div className="h-4 bg-gray-300 rounded w-full"></div>
                        <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                        <div className="h-4 bg-gray-300 rounded w-3/4"></div>

                        <div className="flex items-center gap-4 pt-4">
                            <div className="flex items-center">
                                <div className="h-10 w-10 bg-gray-300 rounded-s-lg"></div>
                                <div className="h-10 w-12 bg-gray-300 border-s border-e border-gray-400"></div>
                                <div className="h-10 w-10 bg-gray-300 rounded-e-lg"></div>
                            </div>
                            <div className="h-10 bg-gray-300 rounded-lg w-32"></div>
                        </div>
                    </div>
                </div>

                {/* Tabs Skeleton */}
                <div className="mb-12 bg-gray-100 rounded-lg overflow-hidden">
                    <div className="border-b border-gray-200">
                        <div className="flex">
                            <div className="h-12 bg-gray-300 w-24 mx-4"></div>
                            <div className="h-12 bg-gray-300 w-24"></div>
                        </div>
                    </div>
                    <div className="p-6">
                        <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
                        <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
                        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    </div>
                </div>

                {/* Related Products Skeleton */}
                <div className="mb-12">
                    <div className="h-6 bg-gray-300 rounded w-1/4 mb-6"></div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="bg-white rounded-lg overflow-hidden border border-gray-200">
                                <div className="bg-gray-300 h-40"></div>
                                <div className="p-3">
                                    <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                                    <div className="h-3 bg-gray-300 rounded w-1/2 mb-2"></div>
                                    <div className="h-4 bg-gray-300 rounded w-1/3"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Wishlist Page Skeleton
    if (pageName === "wishlist") {
        return (
            <div className="container mx-auto px-4 py-8 animate-pulse">
                {/* Breadcrumb Skeleton */}
                <div className="mb-6 flex space-x-2">
                    <div className="h-4 w-20 bg-gray-300 rounded"></div>
                    <div className="h-4 w-4 bg-gray-300 rounded"></div>
                    <div className="h-4 w-24 bg-gray-300 rounded"></div>
                </div>

                {/* Header Skeleton */}
                <div className="flex justify-between items-center mb-6">
                    <div className="h-8 bg-gray-300 rounded w-1/4"></div>
                    <div className="flex items-center">
                        <div className="h-4 bg-gray-300 rounded w-12 me-2"></div>
                        <div className="h-8 bg-gray-300 rounded w-24"></div>
                    </div>
                </div>

                {/* Wishlist Items Skeleton */}
                <div className="grid grid-cols-1 gap-6">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row border border-gray-200">
                            {/* Image Skeleton */}
                            <div className="md:w-1/4 p-4 flex items-center justify-center bg-gray-100">
                                <div className="bg-gray-300 w-48 h-48"></div>
                            </div>

                            {/* Details Skeleton */}
                            <div className="p-6 md:w-3/4 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                                            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                                        </div>
                                        <div className="h-6 w-6 bg-gray-300 rounded"></div>
                                    </div>

                                    <div className="h-5 bg-gray-300 rounded w-1/4 mb-4"></div>
                                    <div className="h-4 bg-gray-300 rounded w-1/3 mb-4"></div>
                                </div>

                                {/* Actions Skeleton */}
                                <div className="flex flex-wrap gap-3 mt-4">
                                    <div className="h-10 bg-gray-300 rounded-lg w-32"></div>
                                    <div className="h-10 bg-gray-300 rounded-lg w-32"></div>
                                    <div className="h-10 bg-gray-300 rounded-lg w-24"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination Skeleton */}
                <div className="mt-8 flex justify-center">
                    <div className="flex items-center gap-1">
                        <div className="h-8 w-16 bg-gray-300 rounded-lg"></div>
                        <div className="h-8 w-8 bg-gray-300 rounded-lg"></div>
                        <div className="h-8 w-8 bg-gray-300 rounded-lg"></div>
                        <div className="h-8 w-8 bg-gray-300 rounded-lg"></div>
                        <div className="h-8 w-16 bg-gray-300 rounded-lg"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Default skeleton (if pageName doesn't match)
    return (
        <div className="animate-pulse">
            <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
        </div>
    );
};

export default SkeletonLoader;