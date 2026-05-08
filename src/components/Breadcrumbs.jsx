import { FiChevronLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Breadcrumbs = ({
    items,
    title,
    description,
    className = ''
}) => {
    return (
        <motion.div
            className={`mb-6 ${className}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Breadcrumb Navigation */}
            <nav aria-label="breadcrumb">
                <ol className="flex items-center flex-wrap space-x-2 space-x-reverse text-sm text-light-700">
                    {items.map((item, index) => (
                        <li key={index} className="flex items-center">
                            {index > 0 && (
                                <FiChevronLeft className="mx-2 text-light-500" size={14} />
                            )}
                            {index === items.length - 1 ? (
                                <span className="text-primary-600 font-medium" aria-current="page">
                                    {item.label}
                                </span>
                            ) : (
                                <Link
                                    to={item.href}
                                    className="hover:text-primary-600 transition-colors duration-200"
                                >
                                    {item.label}
                                </Link>
                            )}
                        </li>
                    ))}
                </ol>
            </nav>

            {/* Optional Title and Description */}
            {title && (
                <motion.h1
                    className="text-2xl font-bold text-light-900 mt-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    {title}
                </motion.h1>
            )}

            {description && (
                <motion.p
                    className="text-light-500 mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    {description}
                </motion.p>
            )}
        </motion.div>
    );
};

export default Breadcrumbs;