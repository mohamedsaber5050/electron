import { motion } from "framer-motion";
import { FaSpinner } from "react-icons/fa";

const LoadingPage = () => {
    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 100 }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            {/* Animated Logo */}
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="mb-8"
            >
                <div className="w-20 h-20 bg-blue-500 rounded-lg flex items-center justify-center shadow-md">
                    <span className="text-white font-bold text-xl">Electron</span>
                </div>
            </motion.div>

            {/* Loading Message */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="text-center mb-8"
            >
                <motion.h1
                    variants={itemVariants}
                    className="text-2xl md:text-3xl font-bold text-gray-800 mb-2"
                >
                    جاري التحميل
                </motion.h1>
                <motion.p
                    variants={itemVariants}
                    className="text-gray-600"
                >
                    الرجاء الانتظار بينما نقوم بتحميل المحتوى
                </motion.p>
            </motion.div>

            {/* Animated Spinner */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="text-blue-500 text-4xl mb-8"
            >
                <FaSpinner />
            </motion.div>

            {/* Loading Progress Indicators */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full max-w-md"
            >
                <motion.div
                    variants={itemVariants}
                    className="h-2 bg-gray-200 rounded-full mb-2 overflow-hidden"
                >
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                        className="h-full bg-blue-500 rounded-full"
                    />
                </motion.div>

                <motion.div
                    variants={itemVariants}
                    className="flex justify-between text-sm text-gray-500"
                >
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                </motion.div>
            </motion.div>

            {/* Animated Product Placeholders */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-12 w-full max-w-4xl"
            >
                {[...Array(6)].map((_, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
                        className="bg-white p-4 rounded-lg shadow-sm border border-gray-100"
                    >
                        <div className="bg-gray-200 h-40 rounded-md mb-3 animate-pulse"></div>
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

export default LoadingPage;