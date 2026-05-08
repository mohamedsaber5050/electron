import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "./../assets/favicon.ico";

const LoadingScreen = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [animationStage, setAnimationStage] = useState(0);
    const [showText, setShowText] = useState(false);

    useEffect(() => {
        // Stage 1: Logo pulse animation (1 second)
        const stage1Timer = setTimeout(() => setAnimationStage(1), 1000);
        
        // Stage 2: Logo shift and text appearance (1.5 seconds)
        const stage2Timer = setTimeout(() => {
            setAnimationStage(2);
            setShowText(true);
        }, 1500);
        
        // Hide loading screen after exactly 3 seconds
        const hideTimer = setTimeout(() => setIsLoading(false), 3000);

        return () => {
            clearTimeout(stage1Timer);
            clearTimeout(stage2Timer);
            clearTimeout(hideTimer);
        };
    }, []);

    const logoVariants = {
        initial: {
            opacity: 0,
            scale: 0.8
        },
        pulse: {
            opacity: [0, 1, 0.7, 1, 0.5],
            scale: [0.8, 1.1, 0.95, 1, 0.9],
            transition: {
                duration: 1.0, // Reduced from 1.5 to 1.0
                times: [0, 0.3, 0.6, 0.8, 1],
                ease: "easeInOut"
            }
        },
        shift: {
            x: -1,
            opacity: 1,
            scale: 1,
            transition: {
                duration: 0.5, // Reduced from 0.8 to 0.5
                ease: "easeOut"
            }
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08, // Reduced from 0.12 to 0.08
                delayChildren: 0.2 // Reduced from 0.3 to 0.2
            }
        }
    };

    const letterVariants = {
        hidden: {
            opacity: 0,
            x: -20
        },
        visible: {
            opacity: 1,
            x: 0,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 200
            }
        }
    };

    const text = "Electron";

    return (
        <AnimatePresence>
            {isLoading && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }} // Reduced from 0.6 to 0.4
                    dir="ltr"
                    className="fixed inset-0 z-[100000] bg-white flex items-center justify-center"
                >
                    <div className="flex items-center">
                        <motion.div
                            variants={logoVariants}
                            initial="initial"
                            animate={animationStage === 0 ? "pulse" : animationStage >= 1 ? "shift" : "initial"}
                            className="flex items-center justify-center"
                        >
                            <img
                                src={logo}
                                alt="Website Logo"
                                className="w-24 h-24 object-contain"
                            />
                        </motion.div>

                        <AnimatePresence>
                            {showText && (
                                <motion.div
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate="visible"
                                    className="ml-2"
                                >
                                    <h1 className="text-4xl font-bold uppercase text-primary-500 tracking-wider flex">
                                        {text.split("").map((char, index) => (
                                            <motion.span
                                                key={index}
                                                variants={letterVariants}
                                                className="inline-block"
                                            >
                                                {char}
                                            </motion.span>
                                        ))}
                                    </h1>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <motion.div
                        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 h-1 w-64 bg-gray-200 rounded-full overflow-hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }} // Reduced from 0.5 to 0.3
                    >
                        <motion.div
                            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600"
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 3.0, ease: "easeInOut" }} // Set to exactly 3 seconds
                        />
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default LoadingScreen;