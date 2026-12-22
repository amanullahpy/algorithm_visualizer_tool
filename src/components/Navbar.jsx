"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { FiMenu, FiX, FiHome, FiChevronDown, FiSun, FiMoon } from 'react-icons/fi';
import { FaSort, FaSearch, FaTable } from 'react-icons/fa';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Logo } from '@/components/brand';

const GlobalSearchDialog = dynamic(
  () => import('./common/GlobalSearchDialog').then((mod) => mod.GlobalSearchDialog),
  { ssr: false }
);

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [openCategory, setOpenCategory] = useState(null);
    const [theme, setTheme] = useState('light');
    const drawerRef = useRef(null);
    const pathname = usePathname();

    // Global keyboard shortcut Ctrl+K / Cmd+K listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsSearchOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Initial theme detection and system theme listener
    useEffect(() => {
        const root = window.document.documentElement;
        const isDark = root.classList.contains('dark');
        setTheme(isDark ? 'dark' : 'light');

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleSystemThemeChange = (e) => {
            const saved = localStorage.getItem('theme');
            if (!saved) {
                if (e.matches) {
                    root.classList.add('dark');
                    setTheme('dark');
                } else {
                    root.classList.remove('dark');
                    setTheme('light');
                }
            }
        };

        mediaQuery.addEventListener('change', handleSystemThemeChange);
        return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
    }, []);

    // Theme toggle handler
    const toggleTheme = () => {
        const root = window.document.documentElement;
        const nextTheme = theme === 'light' ? 'dark' : 'light';
        if (nextTheme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        try {
            localStorage.setItem('theme', nextTheme);
        } catch {
            // Ignore localStorage quota or privacy restrictions
        }
        setTheme(nextTheme);
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: nextTheme }));
    };

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 30);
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
                { name: 'Shell Sort', path: '/sorting/shell_sort' },
                { name: 'TimSort', path: '/sorting/tim_sort' },
                { name: 'Comb Sort', path: '/sorting/comb_sort' },
                { name: 'Cocktail Shaker Sort', path: '/sorting/cocktail_shaker_sort' },
                { name: 'Gnome Sort', path: '/sorting/gnome_sort' },
                { name: 'Cycle Sort', path: '/sorting/cycle_sort' },
                { name: 'Pigeonhole Sort', path: '/sorting/pigeonhole_sort' },
                { name: 'Tree Sort', path: '/sorting/tree_sort' },
                { name: 'Strand Sort', path: '/sorting/strand_sort' },
                { name: 'Pancake Sort', path: '/sorting/pancake_sort' },
                { name: 'Stooge Sort', path: '/sorting/stooge_sort' },
                { name: 'Intro Sort', path: '/sorting/intro_sort' },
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
                { name: 'Sublist Search', path: '/searching/sublist_search' },
                { name: 'Binary Search on Answer', path: '/searching/binary_search_on_answer' },
                { name: 'Two Pointers Search', path: '/searching/two_pointers' },
                { name: 'Sliding Window Search', path: '/searching/sliding_window' },
                { name: 'Hash-Based Search', path: '/searching/hash_search' },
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
                { name: 'Circular Queue', path: '/basic_dsa/circular_queue' },
                { name: 'Priority Queue', path: '/basic_dsa/priority_queue' },
                { name: 'Binary Trees', path: '/basic_dsa/binary_tree' },
                { name: 'AVL Tree', path: '/trees/avl_tree' },
                { name: 'Red-Black Tree', path: '/trees/red_black_tree' },
                { name: 'Trie (Prefix Tree)', path: '/basic_dsa/trie' },
                { name: 'Segment Tree', path: '/basic_dsa/segment_tree' },
                { name: 'Fenwick Tree (BIT)', path: '/basic_dsa/fenwick_tree' },
                { name: 'Disjoint Set (DSU)', path: '/basic_dsa/dsu' },
                { name: 'Hash Tables', path: '/basic_dsa/hash_table' },
                { name: 'Graphs', path: '/basic_dsa/graph_list_matrix' },
                { name: 'B-Trees', path: '/basic_dsa/b_tree' },
            ],
        },
    ];

    // Menu items — slug is the path shown in the nav, independent of the real route
    const menuItems = [
        { name: 'Home', slug: '', icon: <FiHome />, link: '/' },
        { name: 'Sorting', slug: 'sorting', icon: <FaSort />, link: '/sorting' },
        { name: 'Searching', slug: 'searching', icon: <FaSearch />, link: '/searching' },
        { name: 'Data Structures', slug: 'data-structures', icon: <FaTable />, link: '/basic_dsa' },
    ];

    return (
        <>
            <header
                className={`fixed w-full top-0 z-50 transition-all duration-300 border-b ${
                    scrolled
                        ? 'bg-surface/90 shadow-sm border-border'
                        : 'bg-surface/60 border-transparent'
                } backdrop-blur-md text-text-primary`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-3.5">
                    {/* Logo and brand name */}
                    <motion.div
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex items-center"
                    >
                        <Logo variant="primary" size="md" href="/" withSubtitle={false} />
                    </motion.div>

                    {/* Desktop Navigation Links — rendered as the route itself, not a label */}
                    <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
                        {menuItems.map((item, index) => {
                            const isActive = item.link === '/' ? pathname === '/' : pathname?.startsWith(item.link);
                            return (
                                <Link
                                    key={index}
                                    href={item.link}
                                    className={`relative px-3 py-2 font-mono text-[13px] transition-colors duration-150 ${
                                        isActive ? 'text-primary' : 'text-text-secondary hover:text-text-primary'
                                    }`}
                                >
                                    <span className="text-text-muted">/</span>
                                    {item.slug}
                                    {isActive && (
                                        <span className="absolute left-3 right-3 -bottom-px h-px bg-primary" />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right action controls */}
                    <motion.div
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex items-center gap-2 sm:gap-2.5"
                    >
                        {/* Global Search Button Trigger */}
                        <button
                            type="button"
                            onClick={() => setIsSearchOpen(true)}
                            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-md bg-surface hover:bg-surface-hover border border-border text-xs text-text-muted hover:text-text-primary transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            aria-label="Search algorithms (Ctrl+K)"
                            title="Search algorithms (Ctrl+K)"
                        >
                            <FaSearch className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="hidden md:inline text-text-secondary text-xs">Search...</span>
                            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.2 text-[10px] font-mono text-text-muted bg-background border border-border rounded">
                                Ctrl K
                            </kbd>
                        </button>

                        {/* Theme Toggle Button */}
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="text-text-primary p-2 rounded-md hover:bg-surface-hover border border-border transition-colors shadow-sm flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                        >
                            {theme === 'light' ? (
                                <FiMoon className="w-4 h-4 text-text-secondary" />
                            ) : (
                                <FiSun className="w-4 h-4 text-accent-pivot" />
                            )}
                        </button>

                        <Link
                            href="/sorting"
                            className="hidden sm:inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-semibold px-4 py-2 rounded-full transition-colors duration-150 shadow-sm"
                        >
                            Explore visualizers
                        </Link>
                        
                        <button
                            type="button"
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-text-primary p-2 rounded-md hover:bg-surface-hover border border-border transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            aria-expanded={isOpen}
                        >
                            {isOpen ? <FiX className="w-4.5 h-4.5" /> : <FiMenu className="w-4.5 h-4.5" />}
                        </button>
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
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 bg-overlay backdrop-blur-sm z-50"
                            onClick={() => setIsOpen(false)}
                            aria-hidden="true"
                        />
                        {/* Drawer Content */}
                        <motion.aside
                            ref={drawerRef}
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="fixed top-0 right-0 h-full w-80 max-w-full bg-surface shadow-2xl z-50 overflow-y-auto border-l border-border transition-colors duration-200"
                            aria-label="Mobile Navigation Drawer"
                        >
                            <div className="flex flex-col p-5 space-y-5">
                                {/* Header controls */}
                                <div className="flex justify-between items-center pb-3 border-b border-border">
                                    <span className="text-sm font-semibold tracking-tight text-text-primary">Navigation</span>
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        className="text-text-primary p-1.5 rounded-md hover:bg-surface-hover border border-border transition-colors"
                                        aria-label="Close menu"
                                    >
                                        <FiX className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Main navigation links */}
                                <div className="space-y-1.5">
                                    {menuItems.map((item, index) => (
                                        <div key={index}>
                                            <Link
                                                href={item.link}
                                                onClick={() => setIsOpen(false)}
                                                className="flex items-center gap-3 p-2.5 rounded-md hover:bg-surface-hover text-text-primary transition-colors text-xs font-semibold"
                                            >
                                                <span className="text-primary">{item.icon}</span>
                                                <span>{item.name}</span>
                                            </Link>
                                        </div>
                                    ))}
                                </div>

                                {/* Algorithms Drawer Catalog */}
                                <div className="pt-3 border-t border-border">
                                    <h3 className="text-xs font-semibold text-text-primary mb-3">Browse all algorithms</h3>
                                    <div className="space-y-2">
                                        {categories.map((category, catIndex) => (
                                            <div key={catIndex}>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setOpenCategory(openCategory === category.name ? null : category.name)
                                                    }
                                                    className="flex items-center justify-between w-full p-2.5 rounded-md bg-surface hover:bg-surface-hover text-text-primary transition-colors shadow-sm border border-border text-xs font-semibold"
                                                    aria-expanded={openCategory === category.name}
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="text-primary">{category.icon}</span>
                                                        <span>{category.name}</span>
                                                    </div>
                                                    <FiChevronDown
                                                        className={`w-3.5 h-3.5 text-text-muted transition-transform duration-200 ${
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
                                                            className="pl-3 mt-1.5 space-y-1 overflow-hidden"
                                                        >
                                                            {category.algorithms.map((algo, algoIndex) => (
                                                                <Link
                                                                    key={algoIndex}
                                                                    href={algo.path}
                                                                    onClick={() => setIsOpen(false)}
                                                                    className="flex items-center py-1.5 px-2.5 text-xs text-text-secondary hover:text-primary hover:bg-surface-hover rounded-md transition-colors"
                                                                >
                                                                    <span className="h-1.5 w-1.5 rounded-full bg-primary mr-2.5" />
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
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Global Search Dialog Modal */}
            {isSearchOpen && (
                <GlobalSearchDialog
                    isOpen={isSearchOpen}
                    onClose={() => setIsSearchOpen(false)}
                />
            )}
        </>
    );
};

export default Navbar;