import { motion } from "framer-motion";
import { FaTh, FaThList } from "react-icons/fa";

const ShopLoading = () => {
    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    // Loading placeholders
    const breadcrumbs = [...Array(3)].map((_, i) => i);
    const categories = [...Array(6)].map((_, i) => i);
    const productsGrid = [...Array(8)].map((_, i) => i);
    const productsList = [...Array(4)].map((_, i) => i);
    const pagination = [...Array(5)].map((_, i) => i);

    return (
        <div className="container mx-auto px-4 py-8 font-cairo">
            {/* Breadcrumbs */}
            <div className="flex mb-6">
                {breadcrumbs.map((_, i) => (
                    <div key={i} className="flex items-center">
                        <div className="bg-light-200 rounded-full h-4 w-4 mr-2 animate-pulse" />
                        <div className="bg-light-200 h-4 w-20 rounded-md animate-pulse mr-2" />
                        {i < breadcrumbs.length - 1 && (
                            <div className="text-light-300 mx-2">/</div>
                        )}
                    </div>
                ))}
            </div>

            {/* Search Results Header */}
            <div className="mb-6 flex items-center justify-between">
                <div className="bg-light-200 h-8 w-64 rounded-md animate-pulse" />
                <div className="bg-light-200 h-6 w-24 rounded-md animate-pulse" />
            </div>

            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                <div className="bg-light-200 h-10 w-48 rounded-lg animate-pulse mb-4 md:mb-0" />

                <div className="flex items-center gap-4 w-full md:w-auto">
                    {/* Sort Select */}
                    <div className="relative flex-1 md:flex-none md:w-48">
                        <div className="w-full px-4 py-2 border border-light-300  rounded-lg bg-light-200 h-10 animate-pulse" />
                    </div>

                    {/* View Toggles */}
                    <div className="flex rounded-lg overflow-hidden bg-light-200">
                        <div className="p-2 bg-light-300">
                            <FaTh className="text-light-400" />
                        </div>
                        <div className="p-2">
                            <FaThList className="text-light-400" />
                        </div>
                    </div>

                    {/* Filter Button */}
                    <div className="md:hidden flex items-center gap-2 px-4 py-2 rounded-lg bg-light-200 h-10 w-24 animate-pulse" />
                </div>
            </div>

            {/* Main Content */}
            <div className="flex min-h-[90vh] flex-col md:flex-row gap-8">
                {/* Filters Sidebar */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="hidden md:block w-64 p-6 rounded-lg shadow-sm border border-light-300"
                >
                    <div className="relative h-full">
                        <div className="flex justify-between mb-4">
                            <div className="bg-light-200 h-6 w-16 rounded-md animate-pulse" />
                            <div className="bg-light-200 h-5 w-16 rounded-md animate-pulse" />
                        </div>

                        <div className="space-y-6">
                            {/* Categories */}
                            <div>
                                <div className="bg-light-200 h-5 w-16 rounded-md animate-pulse mb-3" />
                                <div className="space-y-2">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="flex items-center">
                                            <div className="bg-light-200 h-4 w-4 rounded mr-2 animate-pulse" />
                                            <div className="bg-light-200 h-4 w-32 rounded-md animate-pulse" />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Brands */}
                            <div>
                                <div className="bg-light-200 h-5 w-24 rounded-md animate-pulse mb-3" />
                                <div className="space-y-2">
                                    {[...Array(5)].map((_, i) => (
                                        <div key={i} className="flex items-center">
                                            <div className="bg-light-200 h-4 w-4 rounded mr-2 animate-pulse" />
                                            <div className="bg-light-200 h-4 w-36 rounded-md animate-pulse" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Products */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="flex-1"
                >
                    {/* Grid View */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {productsGrid.map((_, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                className="bg-white rounded-lg shadow-sm border border-light-300 overflow-hidden"
                            >
                                <div className="aspect-square bg-light-200 animate-pulse" />
                                <div className="p-4">
                                    <div className="bg-light-200 h-5 w-3/4 rounded-md animate-pulse mb-2" />
                                    <div className="bg-light-200 h-4 w-1/2 rounded-md animate-pulse mb-3" />
                                    <div className="flex justify-between items-center">
                                        <div className="bg-light-200 h-6 w-16 rounded-md animate-pulse" />
                                        <div className="flex">
                                            {[...Array(5)].map((_, i) => (
                                                <div key={i} className="text-light-300 ms-1">
                                                    ★
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Pagination */}
                    <div className="mt-8 flex justify-center">
                        <div className="flex items-center gap-1">
                            {pagination.map((_, i) => (
                                <div
                                    key={i}
                                    className="px-3 py-1 border border-light-300 rounded-lg bg-light-200 h-8 w-8 animate-pulse"
                                />
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ShopLoading;