"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FiCopy, FiShare2, FiInfo, FiCode, FiClock, FiCpu, FiLayers, FiTarget } from 'react-icons/fi';
import { BsFillLightningFill, BsGraphUp } from 'react-icons/bs';
import { IoMdSchool } from 'react-icons/io';
import { FaRegLightbulb, FaRegCheckCircle } from 'react-icons/fa';

const HeapSortExplanation = ({ isMaxHeap }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [isHovered, setIsHovered] = useState(false);

    // Heap Sort pseudocode
    const pseudocode = `heapSort(arr):
    n = arr.length
    for i = n / 2 - 1 down to 0:
        heapify(arr, n, i)
    for i = n - 1 down to 0:
        swap(arr[0], arr[i])
        heapify(arr, i, 0)
        
heapify(arr, n, i):
    largestOrSmallest = i
    left = 2 * i + 1
    right = 2 * i + 2
    if left < n and (${isMaxHeap ? 'arr[left] > arr[largestOrSmallest]' : 'arr[left] < arr[largestOrSmallest]'}):
        largestOrSmallest = left
    if right < n and (${isMaxHeap ? 'arr[right] > arr[largestOrSmallest]' : 'arr[right] < arr[largestOrSmallest]'}):
        largestOrSmallest = right
    if largestOrSmallest != i:
        swap(arr[i], arr[largestOrSmallest])
        heapify(arr, n, largestOrSmallest)`;

    // Function to copy pseudocode to clipboard
    const handleCopy = () => {
        navigator.clipboard.writeText(pseudocode);
        toast.custom((t) => (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-xl shadow-lg border border-purple-500/30"
            >
                <FaRegCheckCircle className="text-green-400" size={18} />
                <span className="font-medium">Pseudocode copied to clipboard!</span>
            </motion.div>
        ), { duration: 2000 });
    };

    // Function to share pseudocode (simulated)
    const handleShare = () => {
        const shareUrl = `https://example.com/share?text=${encodeURIComponent(pseudocode)}`;
        window.open(shareUrl, '_blank');
        toast.custom((t) => (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-xl shadow-lg border border-purple-500/30"
            >
                <FaRegCheckCircle className="text-green-400" size={18} />
                <span className="font-medium">Share link generated!</span>
            </motion.div>
        ), { duration: 2000 });
    };

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    };

    // Tabs data
    const tabs = [
        { id: 'details', label: 'Key Details', icon: <FiInfo size={18} /> },
        { id: 'code', label: 'Pseudocode', icon: <FiCode size={18} /> },
        { id: 'applications', label: 'Applications', icon: <BsGraphUp size={18} /> },
        { id: 'learn', label: 'Learn More', icon: <IoMdSchool size={18} /> },
    ];

    // Application examples
    const applications = [
        { title: 'Priority Queues', description: 'Efficiently manages tasks based on priority in scheduling systems.', icon: <FiTarget size={20} className="text-pink-400" /> },
        { title: 'Graph Algorithms', description: 'Used in Dijkstra’s algorithm for shortest path computations.', icon: <BsGraphUp size={20} className="text-blue-400" /> },
        { title: 'Order Statistics', description: 'Quickly finds the k-th largest/smallest element in an array.', icon: <FiLayers size={20} className="text-primary-soft" /> },
        { title: 'Heap-based Sorting', description: 'Sorts data efficiently in scenarios requiring in-place sorting.', icon: <FiCpu size={20} className="text-green-400" /> },
    ];

    // Learning resources
    const resources = [
        { title: 'Interactive Heap Sort Visualization', url: 'https://www.example.com/heap-sort-visualization', description: 'See Heap Sort in action with step-by-step visualization' },
        { title: 'Heap Sort Interview Questions', url: 'https://www.example.com/heap-sort-questions', description: 'Practice with common interview problems' },
        { title: 'Heap vs Other Sorting Algorithms', url: 'https://www.example.com/heap-vs-others', description: 'Compare Heap Sort with Quick Sort, Merge Sort, etc.' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative mt-10 mx-auto max-w-6xl overflow-hidden bg-white dark:bg-canvas-night-soft border border-hairline dark:border-canvas-night-soft rounded-lg p-6 md:p-10 transition-colors duration-200 shadow-sm"
        >
            {/* Content container */}
            <div className="relative z-10">
                {/* Header section with lightning icon */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-col items-center mb-8"
                >
                    <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 500 }}
                        className="mb-4 p-4 rounded-full bg-primary shadow-sm"
                    >
                        <BsFillLightningFill className="text-white text-3xl" />
                    </motion.div>

                    <motion.h2
                        variants={itemVariants}
                        className="text-4xl md:text-5xl font-extrabold mb-4 text-center text-ink dark:text-white font-medium tracking-tight"
                    >
                        Heap Sort Explained
                    </motion.h2>

                    <motion.div
                        variants={itemVariants}
                        className="relative"
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        <p className="text-ink dark:text-white text-lg md:text-xl leading-relaxed text-center max-w-3xl mx-auto font-light">
                            Heap Sort uses a <span className="text-primary dark:text-primary-soft font-semibold">binary heap</span> to sort an array by building a <span className="text-primary-soft font-semibold">{isMaxHeap ? 'max' : 'min'} heap</span> and repeatedly extracting the {isMaxHeap ? 'maximum' : 'minimum'} element.
                        </p>

                        <AnimatePresence>
                            {isHovered && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-white dark:bg-canvas-night-soft border border-hairline dark:border-canvas-night-soft text-ink dark:text-white rounded-lg shadow-lg text-sm max-w-xs text-center"
                                >
                                    <FaRegLightbulb className="inline-block mr-2 text-yellow-300" size={16} />
                                    Heap Sort is in-place but not stable, making it efficient for memory-constrained systems
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </motion.div>

                {/* Tabs navigation */}
                <div className="mb-8">
                    <div className="flex overflow-x-auto space-x-2 p-1 bg-gray-800/50 rounded-xl backdrop-blur-sm">
                        {tabs.map((tab) => (
                            <motion.button
                                key={tab.id}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${activeTab === tab.id ? 'bg-primary text-on-primary shadow-sm' : 'text-ink-mute dark:text-ink-mute-2 hover:bg-gray-700/50'}`}
                            >
                                <span>{tab.icon}</span>
                                <span>{tab.label}</span>
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Tab content */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="min-h-[400px]"
                    >
                        {/* Details Tab */}
                        {activeTab === 'details' && (
                            <motion.div
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                className="grid grid-cols-1 md:grid-cols-2 gap-6"
                            >
                                {/* Left section */}
                                <motion.div
                                    variants={itemVariants}
                                    className="bg-canvas-soft dark:bg-canvas-night border border-hairline dark:border-canvas-night-soft rounded-lg p-6 transition-colors duration-200"
                                >
                                    <h3 className="text-2xl font-semibold mb-6 text-primary dark:text-primary-soft tracking-wide flex items-center">
                                        <FiInfo className="mr-3 text-primary-soft" size={20} />
                                        Algorithm Characteristics
                                    </h3>
                                    <ul className="space-y-5">
                                        {[
                                            { icon: <FiClock size={20} />, label: 'Time Complexity', value: 'O(n log n)', color: 'text-primary-soft' },
                                            { icon: <FiLayers size={20} />, label: 'Space Complexity', value: 'O(1)', color: 'text-primary-soft' },
                                            { icon: <FiCpu size={20} />, label: 'Data Structure', value: 'Heap', color: 'text-blue-400' },
                                            { icon: <FiTarget size={20} />, label: 'Stability', value: 'No', color: 'text-green-400' },
                                        ].map((item, idx) => (
                                            <motion.li
                                                key={idx}
                                                variants={itemVariants}
                                                className="flex items-center gap-4 p-3 rounded-sm bg-white dark:bg-canvas-night border border-hairline dark:border-canvas-night-soft hover:bg-canvas-soft dark:hover:bg-canvas-night transition duration-300"
                                            >
                                                <div className="p-2 rounded-sm bg-canvas-soft dark:bg-canvas-night text-primary-soft dark:text-primary-soft">
                                                    {item.icon}
                                                </div>
                                                <div>
                                                    <span className="block text-sm text-ink-mute dark:text-ink-mute-2">{item.label}</span>
                                                    <span className={`text-lg font-semibold ${item.color}`}>{item.value}</span>
                                                </div>
                                            </motion.li>
                                        ))}
                                    </ul>
                                </motion.div>

                                {/* Right section */}
                                <motion.div
                                    variants={itemVariants}
                                    className="bg-canvas-soft dark:bg-canvas-night border border-hairline dark:border-canvas-night-soft rounded-lg p-6 transition-colors duration-200"
                                >
                                    <h3 className="text-2xl font-semibold mb-6 text-primary dark:text-primary-soft tracking-wide flex items-center">
                                        <BsGraphUp className="mr-3 text-primary-soft" size={20} />
                                        Key Properties
                                    </h3>
                                    <ul className="space-y-4">
                                        {[
                                            `Builds a ${isMaxHeap ? 'max' : 'min'} heap to prioritize ${isMaxHeap ? 'largest' : 'smallest'} elements`,
                                            "In-place sorting algorithm with no extra memory",
                                            "Not stable but guarantees O(n log n) performance",
                                            "Efficient for large datasets with heap properties",
                                        ].map((item, idx) => (
                                            <motion.li key={idx} variants={itemVariants} className="flex items-start gap-3">
                                                <div className="mt-1 min-w-[8px] h-2 bg-primary rounded-full"></div>
                                                <p className="text-ink dark:text-white">{item}</p>
                                            </motion.li>
                                        ))}
                                    </ul>
                                    <motion.div
                                        variants={itemVariants}
                                        className="mt-6 p-4 rounded-sm bg-primary/10 border border-primary-soft/30 text-ink dark:text-white"
                                    >
                                        <p className="text-primary-soft font-medium flex items-center">
                                            <FaRegLightbulb className="mr-2 text-yellow-300" size={16} />
                                            Heap Sort shines in systems where memory is limited but sorting speed is critical
                                        </p>
                                    </motion.div>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* Pseudocode Tab */}
                        {activeTab === 'code' && (
                            <div className="space-y-4">
                                <motion.div variants={itemVariants} className="bg-canvas-soft dark:bg-canvas-night border border-hairline dark:border-canvas-night-soft rounded-lg p-6 transition-colors duration-200">
                                    <h3 className="text-2xl font-semibold mb-4 text-primary-soft flex items-center">
                                        <FiCode className="mr-3 text-primary-soft" size={20} />
                                        Pseudocode
                                    </h3>
                                    <pre className="font-mono text-sm md:text-base text-ink dark:text-white whitespace-pre-wrap bg-gray-700/30 p-4 rounded-lg overflow-x-auto">
                                        {pseudocode}
                                    </pre>
                                </motion.div>
                                <div className="flex justify-end gap-4">
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium transition-colors"
                                        onClick={handleCopy}
                                    >
                                        <FiCopy size={16} /> Copy
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="flex items-center gap-2 px-5 py-3 rounded-sm bg-primary hover:bg-primary-deep text-on-primary font-semibold text-xs py-2 px-3 transition-colors duration-150 shadow-sm transition-colors"
                                        onClick={handleShare}
                                    >
                                        <FiShare2 size={16} /> Share
                                    </motion.button>
                                </div>
                            </div>
                        )}

                        {/* Applications Tab */}
                        {activeTab === 'applications' && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
                                <h3 className="text-2xl font-semibold mb-4 text-primary dark:text-primary-soft">Common Applications</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {applications.map((app, idx) => (
                                        <motion.div
                                            key={idx}
                                            variants={itemVariants}
                                            className="bg-white dark:bg-canvas-night-soft p-5 border border-hairline dark:border-canvas-night-soft rounded-lg hover:border-primary-soft/50 hover:shadow-sm transition-all duration-200"
                                        >
                                            <div className="flex items-center mb-3">
                                                {app.icon}
                                                <h4 className="text-lg font-semibold text-ink dark:text-white ml-2">{app.title}</h4>
                                            </div>
                                            <p className="text-ink dark:text-white">{app.description}</p>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Learn More Tab */}
                        {activeTab === 'learn' && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
                                <h3 className="text-2xl font-semibold mb-4 text-primary-soft">Learning Resources</h3>
                                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
                                    {resources.map((resource, idx) => (
                                        <motion.div
                                            key={idx}
                                            variants={itemVariants}
                                            className="bg-white dark:bg-canvas-night-soft p-5 border border-hairline dark:border-canvas-night-soft rounded-lg hover:border-primary-soft/50 hover:shadow-sm transition-all duration-200"
                                        >
                                            <div className="flex items-start gap-3">
                                                <IoMdSchool className="text-xl text-primary mt-1" />
                                                <div>
                                                    <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-lg font-semibold text-ink dark:text-white hover:text-primary dark:hover:text-primary-soft transition-colors">
                                                        {resource.title}
                                                    </a>
                                                    <p className="text-ink-mute dark:text-ink-mute-2">{resource.description}</p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            </motion.div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default HeapSortExplanation;