import { motion } from "framer-motion";

// Animation variants for the loading placeholders
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            // staggerChildren: 0.1,
            staggerChildren: 0,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
};

const HomeProductsLoading = () => {
    return (
        <div className="relative">
            {/* Animated Product Placeholders */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full"
            >
                {[...Array(8)].map((_, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
                        className="bg-white p-4 rounded-lg shadow-sm border border-gray-100"
                    >
                        <div className="bg-gray-200 h-58 rounded-md mb-3 animate-pulse"></div>
                        <div className="space-y-2">
                            <div className="bg-gray-200 h-4 rounded animate-pulse"></div>
                            <div className="bg-gray-200 h-4 rounded animate-pulse w-3/4"></div>
                            <div className="bg-gray-200 h-4 rounded animate-pulse w-1/2"></div>
                        </div>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default HomeProductsLoading;