import { motion } from "framer-motion";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
};

const CategoriesSwiperLoading = () => {
    return (
        <div className="categories-container py-8 relative overflow-hidden">
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-nowrap overflow-x-auto gap-4 pb-4 [-ms-overflow-style:none]  /* IE and Edge */
             [scrollbar-width:none]     /* Firefox */
             [&::-webkit-scrollbar]:hidden /* WebKit browsers */"
            >
                {[...Array(8)].map((_, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
                        className="flex-shrink-0 w-[calc(50%-0.75rem)] sm:w-[calc(33.333%-0.75rem)] md:w-[calc(25%-0.75rem)] lg:w-[calc(20%-0.75rem)] xl:w-[calc(12.5%-0.75rem)]"
                    >
                        <div className="category-card bg-white rounded-lg shadow-sm border border-light-200 aspect-square">
                            <div className="flex flex-col items-center justify-center w-full h-full">
                                <div className="bg-light-200 w-full h-full rounded-md animate-pulse"></div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default CategoriesSwiperLoading;