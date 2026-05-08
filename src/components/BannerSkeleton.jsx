import React from 'react';

const BannerSkeleton = () => {
    return (
        <div className="w-full my-4 rounded-lg overflow-hidden shadow relative font-cairo animate-pulse">
            <div className="relative aspect-[16/9] w-full bg-light-300">
                {/* Main banner image skeleton */}
                <div className="w-full h-full bg-light-400"></div>
            </div>

            {/* Pagination skeleton */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                {[...Array(3)].map((_, index) => (
                    <div
                        key={index}
                        className="w-8 h-2 rounded-full bg-light-200 bg-opacity-70"
                    ></div>
                ))}
            </div>
        </div>
    );
};

export default BannerSkeleton;