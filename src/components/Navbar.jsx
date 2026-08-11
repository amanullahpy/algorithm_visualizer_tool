"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiHome, FiInfo, FiBook, FiMessageSquare, FiChevronDown, FiSun, FiMoon } from 'react-icons/fi';
import { FaSort, FaSearch, FaTable } from 'react-icons/fa';
import Link from 'next/link';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [openCategory, setOpenCategory] = useState(null);
    const [theme, setTheme] = useState('light');
    const drawerRef = useRef(null);

    // Initial theme detection
    useEffect(() => {
        const root = window.document.documentElement;
        const initialTheme = root.classList.contains('dark') ? 'dark' : 'light';
        setTheme(initialTheme);
    }, []);

    // Theme toggle handler
    const toggleTheme = () => {
        const root = window.document.documentElement;
        if (theme === 'light') {
            root.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            setTheme('dark');
        } else {
            root.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            setTheme('light');
        }
    };

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close drawer on resize if open
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 1024 && isOpen) setIsOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isOpen]);

    // Close drawer on outside click
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (isOpen && drawerRef.current && !drawerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isOpen]);

    // Categories and algorithms
    const categories = [
        {
            name: 'Sorting',
            icon: <FaSort />,
            algorithms: [
                { name: 'Bubble Sort', path: '/sorting/bubble_sort' },
                { name: 'Selection Sort', path: '/sorting/selection_sort' },
                { name: 'Insertion Sort', path: '/sorting/insertion_sort' },
                { name: 'Merge Sort', path: '/sorting/merge_sort' },
                { name: 'Quicksort', path: '/sorting/quicksort' },
                { name: 'Heap Sort', path: '/sorting/heap_sort' },
                { name: 'Counting Sort', path: '/sorting/counting_sort' },
                { name: 'Radix Sort', path: '/sorting/radix_sort' },
                { name: 'Bucket Sort', path: '/sorting/bucket_sort' },
            ],
        },
        {
            name: 'Searching',
            icon: <FaSearch />,
            algorithms: [
                { name: 'Linear Search', path: '/searching/linear_search' },
                { name: 'Binary Search', path: '/searching/binary_search' },
                { name: 'Jump Search', path: '/searching/jump_search' },
                { name: 'Interpolation Search', path: '/searching/interpolation_search' },
                { name: 'Exponential Search', path: '/searching/exponential_search' },
                { name: 'Ternary Search', path: '/searching/ternary_search' },
                { name: 'Fibonacci Search', path: '/searching/fibonacci_search' },
                { name: 'Depth-First Search', path: '/searching/dfs' },
                { name: 'Breadth-First Search', path: '/searching/bfs' },
            ],
        },
        {
            name: 'Data Structures',
            icon: <FaTable />,
            algorithms: [
                { name: 'Arrays', path: '/basic_dsa/array' },
                { name: 'Linked Lists', path: '/basic_dsa/linked_list' },
                { name: 'Doubly Linked Lists', path: '/basic_dsa/doubly_linked_list' },
                { name: 'Stacks', path: '/basic_dsa/stack' },
                { name: 'Queues', path: '/basic_dsa/queue' },
                { name: 'Binary Trees', path: '/basic_dsa/binary_tree' },
                { name: 'Hash Tables', path: '/basic_dsa/hash_table' },
                { name: 'Graphs', path: '/basic_dsa/graph_list_matrix' },
                { name: 'B-Trees', path: '/basic_dsa/b_tree' },
            ],
        },
    ];

    // Menu items
    const menuItems = [
        { name: 'Home', icon: <FiHome />, link: '/' },
        { name: 'Sorting', icon: <FaSort />, link: '/sorting' },
        { name: 'Searching', icon: <FaSearch />, link: '/searching' },
        { name: 'Data Structures', icon: <FaTable />, link: '/basic_dsa' },
    ];

    return (
        <>
            <header
                className={`fixed w-full top-0 z-50 transition-all duration-300 border-b ${
                    scrolled
                        ? 'bg-white/90 dark:bg-[#171717]/90 shadow-sm border-hairline dark:border-canvas-night-soft'
                        : 'bg-white/50 dark:bg-[#171717]/50 border-transparent'
                } backdrop-blur-md text-ink dark:text-white`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-4">
                    {/* Logo and company name */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex items-center"
                    >
                        <Link href="/" className="flex items-center gap-3">
                            <motion.div
                                whileHover={{ rotate: 360, scale: 1.1 }}
                                transition={{ duration: 0.5 }}
                                className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center shadow-sm"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="w-5 h-5 text-on-primary"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            </motion.div>
                            <span className="text-xl font-semibold tracking-tight text-ink dark:text-white">
                                AlgoViz.
                            </span>
                        </Link>
                    </motion.div>

                    {/* Desktop Navigation Links */}
                    <div className="hidden lg:flex items-center gap-8">
                        {menuItems.map((item, index) => (
                            <Link
                                key={index}
                                href={item.link}
                                className="text-xs font-semibold text-ink-mute dark:text-ink-mute-2 hover:text-primary dark:hover:text-primary-soft transition-colors duration-150"
                            >
                                {item.name}
                            </Link>
                        ))}
                    </div>

                    {/* Right menu side buttons */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex items-center gap-3"
                    >
                        {/* Theme Toggle Switch */}
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={toggleTheme}
                            className="text-ink dark:text-white p-1.5 rounded-sm hover:bg-canvas-soft dark:hover:bg-canvas-night-soft border border-hairline dark:border-canvas-night-soft transition-all shadow-sm flex items-center justify-center"
                            aria-label="Toggle light/dark theme"
                        >
                            {theme === 'light' ? <FiMoon size={16} /> : <FiSun size={16} />}
                        </motion.button>

                        <Link
                            href="/sorting"
                            className="hidden sm:inline-flex items-center justify-center bg-primary hover:bg-primary-deep text-on-primary text-xs font-semibold px-4 py-2 rounded-sm transition-colors duration-200"
                        >
                            Explore Visualizers
                        </Link>
                        
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-ink dark:text-white p-1.5 rounded-sm hover:bg-canvas-soft dark:hover:bg-canvas-night-soft border border-hairline dark:border-canvas-night-soft transition-all shadow-sm"
                            aria-label="Toggle navigation menu"
                        >
                            {isOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                        </motion.button>
                    </motion.div>
                </div>
            </header>

            {/* Responsive Mobile Drawer */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Overlay backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.3 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 bg-ink z-50"
                            onClick={() => setIsOpen(false)}
                        />
                        {/* Drawer Content wrapper */}
                        <motion.div
                            ref={drawerRef}
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="fixed top-0 right-0 h-full w-80 max-w-full bg-white dark:bg-canvas-night shadow-2xl z-50 overflow-y-auto border-l border-hairline dark:border-canvas-night-soft transition-colors duration-200"
                        >
                            <div className="flex flex-col p-6 space-y-6">
                                {/* Header controls */}
                                <div className="flex justify-between items-center pb-4 border-b border-hairline dark:border-canvas-night-soft">
                                    <span className="text-sm font-semibold tracking-tight">Navigation</span>
                                    <motion.button
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setIsOpen(false)}
                                        className="text-ink dark:text-white p-1.5 rounded-sm hover:bg-canvas-soft dark:hover:bg-canvas-night-soft border border-hairline dark:border-canvas-night-soft transition-all"
                                    >
                                        <FiX size={18} />
                                    </motion.button>
                                </div>

                                {/* Main links */}
                                <div className="space-y-2">
                                    {menuItems.map((item, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <Link
                                                href={item.link}
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center gap-3 p-3 rounded-sm hover:bg-canvas-soft dark:hover:bg-canvas-night-soft text-ink dark:text-white transition-all duration-150"
                                            >
                                                <span className="text-primary-soft">{item.icon}</span>
                                                <span className="text-xs font-semibold">{item.name}</span>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Algorithms Drawer Sections */}
                                <div className="pt-4 border-t border-hairline dark:border-canvas-night-soft">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-ink-mute dark:text-ink-mute-2 mb-3">Algorithms Catalog</h3>
                                    <div className="space-y-2">
                                        {categories.map((category, catIndex) => (
                                            <div key={catIndex}>
                                                <button
                                                    onClick={() =>
                                                        setOpenCategory(openCategory === category.name ? null : category.name)
                                                    }
                                                    className="flex items-center justify-between w-full p-3 rounded-sm bg-canvas-soft dark:bg-canvas-night-soft hover:bg-canvas-soft/80 dark:hover:bg-canvas-night-soft/80 text-ink dark:text-white transition-all duration-150 shadow-sm border border-hairline dark:border-canvas-night-soft"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-primary-soft">{category.icon}</span>
                                                        <span className="text-xs font-semibold">{category.name}</span>
                                                    </div>
                                                    <FiChevronDown
                                                        className={`text-ink-mute dark:text-ink-mute-2 transition-transform duration-200 ${
                                                            openCategory === category.name ? 'rotate-180' : ''
                                                        }`}
                                                    />
                                                </button>

                                                <AnimatePresence>
                                                    {openCategory === category.name && (
                                                        <motion.div
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            transition={{ duration: 0.2 }}
                                                            className="pl-4 mt-2 space-y-1 overflow-hidden"
                                                        >
                                                            {category.algorithms.map((algo, algoIndex) => (
                                                                <Link
                                                                    key={algoIndex}
                                                                    href={algo.path}
                                                                    onClick={() => setIsOpen(false)}
                                                                    className="flex items-center py-2 px-3 text-xs text-ink-mute dark:text-ink-mute-2 hover:text-primary dark:hover:text-primary-soft hover:bg-canvas-soft dark:hover:bg-canvas-night-soft rounded-sm transition-all duration-150"
                                                                >
                                                                    <span className="h-1.5 w-1.5 rounded-full bg-primary mr-3" />
                                                                    {algo.name}
                                                                </Link>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;