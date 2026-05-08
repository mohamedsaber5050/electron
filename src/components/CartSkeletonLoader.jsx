// src/components/CartSkeletonLoader.jsx
import React from 'react';

const CartSkeletonLoader = ({ step = 'cart' }) => {
    // Cart view skeleton
    if (step === 'cart') {
        return (
            <div className="container mx-auto px-4 py-8 animate-pulse">
                {/* Breadcrumb Skeleton */}
                <div className="mb-6 flex space-x-2">
                    <div className="h-4 w-20 bg-gray-300 rounded"></div>
                    <div className="h-4 w-4 bg-gray-300 rounded"></div>
                    <div className="h-4 w-32 bg-gray-300 rounded"></div>
                </div>

                {/* Header Skeleton */}
                <div className="flex justify-between mb-6">
                    <div className="h-8 bg-gray-300 rounded w-1/4"></div>
                    <div className="h-10 bg-gray-300 rounded w-32"></div>
                </div>

                {/* Cart with items skeleton */}
                <div className="grid md:grid-cols-3 gap-6">
                    {/* Cart items list skeleton */}
                    <div className="md:col-span-2 space-y-4">
                        {[...Array(2)].map((_, i) => (
                            <div key={i} className="bg-white rounded-lg shadow-sm p-4 flex">
                                <div className="h-20 w-20 bg-gray-300 rounded me-4"></div>
                                <div className="flex-1">
                                    <div className="h-5 bg-gray-300 rounded w-3/4 mb-2"></div>
                                    <div className="h-4 bg-gray-300 rounded w-1/2 mb-3"></div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 bg-gray-300 rounded-s-md"></div>
                                            <div className="h-8 w-10 bg-gray-300 border-s border-e border-gray-400"></div>
                                            <div className="h-8 w-8 bg-gray-300 rounded-e-md"></div>
                                        </div>
                                        <div className="h-8 w-8 bg-gray-300 rounded"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order summary skeleton */}
                    <div className="bg-white rounded-lg shadow-sm p-6 h-fit">
                        <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between">
                                <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                            </div>
                            <div className="flex justify-between">
                                <div className="h-4 bg-gray-300 rounded w-1/3"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                            </div>
                            <div className="flex justify-between">
                                <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                            </div>
                        </div>
                        <div className="border-t border-gray-200 pt-4 mb-6">
                            <div className="flex justify-between">
                                <div className="h-5 bg-gray-300 rounded w-1/4"></div>
                                <div className="h-5 bg-gray-300 rounded w-1/6"></div>
                            </div>
                        </div>
                        <div className="h-10 bg-gray-300 rounded w-full"></div>
                    </div>

                    {/* Checkout button skeleton */}
                    <div className="md:col-span-3">
                        <div className="h-12 bg-gray-300 rounded w-40"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Checkout view skeleton
    if (step === 'checkout') {
        return (
            <div className="container mx-auto px-4 py-8 animate-pulse">
                {/* Breadcrumb Skeleton */}
                <div className="mb-6 flex space-x-2">
                    <div className="h-4 w-20 bg-gray-300 rounded"></div>
                    <div className="h-4 w-4 bg-gray-300 rounded"></div>
                    <div className="h-4 w-40 bg-gray-300 rounded"></div>
                </div>

                {/* Header Skeleton */}
                <div className="mb-6">
                    <div className="h-8 bg-gray-300 rounded w-1/4"></div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Checkout form skeleton */}
                    <div className="md:col-span-2">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="h-6 bg-gray-300 rounded w-1/4 mb-6"></div>

                            <div className="grid md:grid-cols-2 gap-4 mb-6">
                                <div className="h-12 bg-gray-300 rounded"></div>
                                <div className="h-12 bg-gray-300 rounded"></div>
                                <div className="h-12 bg-gray-300 rounded"></div>
                                <div className="h-12 bg-gray-300 rounded"></div>
                                <div className="h-12 bg-gray-300 rounded md:col-span-2"></div>
                                <div className="h-12 bg-gray-300 rounded md:col-span-2"></div>
                            </div>

                            <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="h-12 bg-gray-300 rounded"></div>
                                <div className="h-12 bg-gray-300 rounded"></div>
                            </div>

                            <div className="h-12 bg-gray-300 rounded w-full"></div>
                        </div>
                    </div>

                    {/* Order summary skeleton */}
                    <div className="bg-white rounded-lg shadow-sm p-6 h-fit">
                        <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>

                        {/* Cart items skeleton */}
                        <div className="space-y-4 mb-6">
                            {[...Array(2)].map((_, i) => (
                                <div key={i} className="flex">
                                    <div className="h-16 w-16 bg-gray-300 rounded ms-3"></div>
                                    <div className="flex-1">
                                        <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                                        <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Summary skeleton */}
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between">
                                <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                            </div>
                            <div className="flex justify-between">
                                <div className="h-4 bg-gray-300 rounded w-1/3"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                            </div>
                            <div className="flex justify-between">
                                <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <div className="flex justify-between">
                                <div className="h-5 bg-gray-300 rounded w-1/4"></div>
                                <div className="h-5 bg-gray-300 rounded w-1/6"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default skeleton
    return (
        <div className="container mx-auto px-4 py-8 animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
        </div>
    );
};

export default CartSkeletonLoader;