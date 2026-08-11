"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css';
import 'tippy.js/themes/light-border.css';
import { FiCopy, FiShare, FiShare2, FiInfo, FiClock, FiLayers, FiTarget, FiCpu, FiLightbulb, FiCode, FiSearch } from 'react-icons/fi';
import { BsFillLightningFill, BsGraphUp } from 'react-icons/bs';
import { FaRegLightbulb } from 'react-icons/fa';
import { IoMdSchool } from 'react-icons/io';

const InterpolationSearchExplanation = () => {
    const [activeTab, setActiveTab] = useState('details');
    const [isHovered, setIsHovered] = useState(false);

    // Function to copy pseudocode to clipboard
    const handleCopy = () => {
        const pseudocode = `interpolationSearch(arr, target):
    low = 0
    high = arr.length - 1
    while low <= high AND target >= arr[low] AND target <= arr[high]:
        pos = low + [(target - arr[low]) * (high - low)] / (arr[high] - arr[low])
        if arr[pos] == target:
            return pos
        else if arr[pos] < target:
            low = pos + 1
        else:
            high = pos - 1
    return -1 // Not found`;
        navigator.clipboard.writeText(pseudocode);
        toast.success('Pseudocode copied to clipboard!', {
            style: {
                background: '#333',
                color: '#fff',
                border: '1px solid #9333ea',
            },
        });
    };

    // Function to share pseudocode (simulated; adjust for real sharing)
    const handleShare = () => {
        const pseudocode = `interpolationSearch(arr, target):
    low = 0
    high = arr.length - 1
    while low <= high AND target >= arr[low] AND target <= arr[high]:
        pos = low + [(target - arr[low]) * (high - low)] / (arr[high] - arr[low])
        if arr[pos] == target:
            return pos
        else if arr[pos] < target:
            low = pos + 1
        else:
            high = pos - 1
    return -1 // Not found`;
        const shareUrl = `https://example.com/share?text=${encodeURIComponent(pseudocode)}`;
        window.open(shareUrl, '_blank');
        toast.success('Share link generated!', {
            style: {
                background: '#333',
                color: '#fff',
                border: '1px solid #9333ea',
            },
        });
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    };

    const tabs = [
        { id: 'details', label: 'Key Details', icon: <FiInfo size={18} /> },
        { id: 'code', label: 'Pseudocode', icon: <FiCode size={18} /> },
        { id: 'applications', label: 'Applications', icon: <BsGraphUp size={18} /> },
        { id: 'learn', label: 'Learn More', icon: <IoMdSchool size={18} /> },
    ];

    const applications = [
        { title: 'Telecommunication', description: 'Searching for specific subscriber records within a large network directory.', icon: <FiTarget size={20} className="text-pink-400" /> },
        { title: 'Logarithm Tables', description: 'Fast data extraction from logarithm tables with exponential spacing.', icon: <BsGraphUp size={20} className="text-blue-400" /> },
        { title: 'Financial Datasets', description: 'Queries for specific values where data shows uniformity with financial metrics.', icon: <FiLayers size={20} className="text-primary-soft" /> },
        { title: 'Array Compression', description: 'Facilitates effective and optimized algorithm to search for data.', icon: <FiCpu size={20} className="text-green-400" /> },
    ];

    const resources = [
        { title: 'Interactive Interpolation Search Visualization', url: 'https://www.example.com/interpolation-search-visualization', description: 'See Interpolation Search in action with step-by-step visualization' },
        { title: 'Common Interpolation Search Interview Questions', url: 'https://www.example.com/interpolation-search-interview-questions', description: 'Practice with frequently asked interview problems' },
        { title: 'Interpolation Search vs Binary Search Comparison', url: 'https://www.example.com/interpolation-search-vs-binary-search', description: 'Understand when to choose Interpolation Search over Binary Search' },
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
                        Interpolation Search
                    </motion.h2>

                    <motion.div
                        variants={itemVariants}
                        className="relative"
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        <p className="text-ink dark:text-white text-lg md:text-xl leading-relaxed text-center max-w-3xl mx-auto font-light">
                            Interpolation Search is an <span className="text-primary dark:text-primary-soft font-semibold">enhanced variant</span> of binary search, optimized for <span className="text-primary-soft font-semibold">uniformly distributed sorted arrays</span>. It smartly estimates the target’s position using linear interpolation.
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
                                    Interpolation Search can be very fast, requires sorted and evenly spaced values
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
                                className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${activeTab === tab.id ? 'bg-primary text-on-primary shadow-sm' : 'text-ink-mute dark:text-ink-mute-2 hover:bg-gray-700/50'
                                    }`}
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
                                    <ul className="text-ink dark:text-white list-none space-y-3">
                                        {[
                                            { label: 'Time Complexity', value: 'O(log log n) average, O(n) worst', color: 'text-primary-soft', tooltip: 'Super fast on uniform data, linear in worst case' },
                                            { label: 'Space Complexity', value: 'O(1)', color: 'text-primary-soft', tooltip: 'Constant space, no extra memory needed' },
                                            { label: 'Prerequisite', value: 'Sorted, uniformly distributed data', color: 'text-yellow-400', tooltip: 'Requires sorted and evenly spaced values' },
                                            { label: 'Best Use', value: 'Large, evenly distributed datasets', color: 'text-blue-400', tooltip: 'Shines with big, uniform arrays' },
                                        ].map((item, idx) => (
                                            <Tippy key={idx} content={item.tooltip} theme="light-border" placement="right">
                                                <motion.li
                                                    whileHover={{ scale: 1.02, x: 5, backgroundColor: 'rgba(147, 51, 234, 0.1)' }}
                                                    transition={{ duration: 0.2 }}
                                                    className="flex items-center gap-2 p-2 rounded-lg cursor-pointer"
                                                >
                                                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                                                    <span className="font-semibold text-primary dark:text-primary-soft">{item.label}:</span>
                                                    <span className={`${item.color} font-medium`}>{item.value}</span>
                                                </motion.li>
                                            </Tippy>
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
                                            "Estimates target position based on value distribution",
                                            "Can perform extremely well on uniformly distributed data",
                                            "Performance degrades with non-uniform data",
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
                                            Sensitive to the distribution of data. Best results when the data is uniformly distributed.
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
                                        <code className="block text-purple-200">
                                            interpolationSearch(arr, target):{'\n'}
                                            <span className="ml-4 text-primary-soft">low = 0</span>{'\n'}
                                            <span className="ml-4 text-primary-soft">high = arr.length - 1</span>{'\n'}
                                            <span className="ml-4 text-blue-300">{"while low <= high AND target >= arr[low] AND target <= arr[high]:"}</span>{'\n'}
                                            <span className="ml-8 text-yellow-300">pos = low + [(target - arr[low]) * (high - low)] / (arr[high] - arr[low])</span>{'\n'}
                                            <span className="ml-8 text-blue-300">if arr[pos] == target:</span>{'\n'}
                                            <span className="ml-12 text-green-300">return pos</span>{'\n'}
                                            <span className="ml-8 text-blue-300">{"else if arr[pos] < target:"}</span>{'\n'}
                                            <span className="ml-12 text-yellow-300">low = pos + 1</span>{'\n'}
                                            <span className="ml-8 text-blue-300">else:</span>{'\n'}
                                            <span className="ml-12 text-yellow-300">high = pos - 1</span>{'\n'}
                                            <span className="ml-4 text-yellow-300">return -1</span> <span className="text-gray-500">{"// Not found"}</span>
                                        </code>
                                    </pre>
                                </motion.div>
                                <div className="flex justify-end gap-4">
                                    <motion.button
                                        whileHover={{ scale: 1.05, boxShadow: '0 0 15px rgba(147, 51, 234, 0.5)' }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleCopy}
                                        className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary text-white rounded-full shadow-md hover:from-purple-700 hover:to-indigo-700 transition-all duration-300"
                                    >
                                        <FiCopy size={16} />
                                        <span className="text-sm font-semibold">Copy</span>
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.05, boxShadow: '0 0 15px rgba(147, 51, 234, 0.5)' }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleShare}
                                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-full shadow-md hover:from-pink-700 hover:to-purple-700 transition-all duration-300"
                                    >
                                        <FiShare2 size={16} />
                                        <span className="text-sm font-semibold">Share</span>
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
                                                <p className="text-ink dark:text-white">{app.description}</p>
                                            </div>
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
                                        <motion.div key={idx} variants={itemVariants} className="bg-white dark:bg-canvas-night-soft p-5 border border-hairline dark:border-canvas-night-soft rounded-lg hover:border-primary-soft/50 hover:shadow-sm transition-all duration-200">
                                            <div className="flex items-start gap-3">
                                                <IoMdSchool className="text-xl text-primary mt-1" />
                                                <div>
                                                    <a href={resource.url} target='_blank' rel="noopener noreferrer" className="text-lg font-semibold text-ink dark:text-white hover:text-primary dark:hover:text-primary-soft transition-colors">{resource.title}</a>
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

export default InterpolationSearchExplanation;