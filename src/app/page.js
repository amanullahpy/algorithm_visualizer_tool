"use client";

import React, { useState, useEffect } from 'react';
import { FaSort, FaSearch, FaTable, FaGithub, FaPlay, FaSync } from 'react-icons/fa';
import { MdOutlineKeyboardArrowRight, MdCode, MdSpeed, MdAutoGraph } from 'react-icons/md';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

const HomePage = () => {
    const [mockActiveIndex, setMockActiveIndex] = useState(2);
    const [mockArray, setMockArray] = useState([35, 60, 20, 85, 45, 95, 15, 70]);
    const [mockStatus, setMockStatus] = useState("Comparing indices 2 and 3");

    // Simple animation loop for the product mockup to make it look active
    useEffect(() => {
        const interval = setInterval(() => {
            setMockActiveIndex((prev) => (prev + 1) % 7);
            setMockArray((prev) => {
                const next = [...prev];
                // Swap occasionally
                if (Math.random() > 0.6) {
                    const idx1 = Math.floor(Math.random() * 8);
                    const idx2 = Math.floor(Math.random() * 8);
                    [next[idx1], next[idx2]] = [next[idx2], next[idx1]];
                    setMockStatus(`Swapping values at index ${idx1} and ${idx2}`);
                } else {
                    setMockStatus(`Comparing indices ${mockActiveIndex} and ${mockActiveIndex + 1}`);
                }
                return next;
            });
        }, 1800);
        return () => clearInterval(interval);
    }, [mockActiveIndex]);

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-canvas dark:bg-canvas-night text-ink dark:text-white flex flex-col font-sans overflow-x-hidden pt-16 transition-colors duration-200">
                
                {/* Hero Section */}
                <section className="relative w-full max-w-7xl mx-auto px-6 pt-24 pb-16 text-center z-10">
                    {/* Emerald highlight tag */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary text-on-primary rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
                        <span className="w-1.5 h-1.5 rounded-full bg-on-primary animate-pulse" />
                        Interactive Engine
                    </div>

                    <h1 className="text-5xl md:text-7xl font-medium tracking-tight text-ink dark:text-white max-w-4xl mx-auto leading-[1.05] mb-6">
                        Discover Algorithm <span className="text-primary">Visualizations</span>
                    </h1>

                    <p className="text-lg md:text-xl text-ink-mute dark:text-ink-mute-2 max-w-2xl mx-auto leading-relaxed mb-10 font-normal">
                        An open-source database of algorithms and data structures built for engineers. Analyze time complexities, inspect structures, and run visual trace logs.
                    </p>

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                        <Link
                            href="/sorting"
                            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-primary hover:bg-primary-deep text-on-primary font-medium rounded-sm text-sm transition-colors duration-200"
                        >
                            Start Visualizing <MdOutlineKeyboardArrowRight className="ml-1 text-lg" />
                        </Link>
                        <a
                            href="https://github.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-white dark:bg-canvas-night hover:bg-canvas-soft dark:hover:bg-canvas-night-soft border border-hairline-strong dark:border-canvas-night-soft text-ink dark:text-white font-medium rounded-sm text-sm transition-colors duration-200"
                        >
                            <FaGithub className="mr-2 text-base" /> View Source
                        </a>
                    </div>
                </section>

                {/* Dense Product UI Mockup (Supports Light & Dark Theme natively) */}
                <section className="w-full max-w-5xl mx-auto px-6 mb-24">
                    <div className="relative bg-white dark:bg-canvas-night rounded-lg border border-hairline dark:border-canvas-night-soft shadow-2xl overflow-hidden transition-colors duration-200">
                        {/* Mockup Header/Chrome */}
                        <div className="flex items-center justify-between px-4 py-3 bg-canvas-soft dark:bg-[#1e1e1e] border-b border-hairline dark:border-canvas-night-soft transition-colors duration-200">
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                                <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                                <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                                <span className="ml-3 text-xs font-mono text-ink-mute dark:text-ink-mute-2">visualizer_console_active.sh</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="inline-flex items-center px-1.5 py-0.5 bg-white dark:bg-[#202020] text-primary-deep dark:text-primary text-[10px] font-mono border border-hairline dark:border-canvas-night-soft rounded-sm transition-colors duration-200">
                                    ESTIMATING COMPILATION
                                </span>
                            </div>
                        </div>

                        {/* Mockup Body Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-12 h-[380px] font-mono text-xs">
                            {/* Left Pane (Algorithm Navigator) */}
                            <div className="md:col-span-3 bg-canvas-soft dark:bg-[#171717] border-r border-hairline dark:border-canvas-night-soft p-4 flex flex-col justify-between transition-colors duration-200">
                                <div>
                                    <div className="text-[10px] font-semibold text-ink-mute dark:text-ink-mute-2 uppercase tracking-wider mb-3">Workspace</div>
                                    <ul className="space-y-1.5 text-ink-mute dark:text-ink-mute-2">
                                        <li className="flex items-center gap-2 p-1.5 rounded-sm bg-white dark:bg-[#202020] text-ink dark:text-white border border-hairline dark:border-canvas-night-soft transition-colors duration-200">
                                            <FaSort className="text-primary text-[10px]" /> sorting/bubble_sort
                                        </li>
                                        <li className="flex items-center gap-2 p-1.5 rounded-sm hover:text-ink dark:hover:text-white hover:bg-white dark:hover:bg-[#202020] transition-colors duration-200">
                                            <FaSearch className="text-[10px]" /> searching/binary_search
                                        </li>
                                        <li className="flex items-center gap-2 p-1.5 rounded-sm hover:text-ink dark:hover:text-white hover:bg-white dark:hover:bg-[#202020] transition-colors duration-200">
                                            <FaTable className="text-[10px]" /> structures/linked_list
                                        </li>
                                        <li className="flex items-center gap-2 p-1.5 rounded-sm hover:text-ink dark:hover:text-white hover:bg-white dark:hover:bg-[#202020] transition-colors duration-200">
                                            <FaTable className="text-[10px]" /> structures/binary_tree
                                        </li>
                                    </ul>
                                </div>
                                <div className="text-[10px] text-ink-mute dark:text-ink-mute-2">
                                    PID: 12480 · Status: OK
                                </div>
                            </div>

                            {/* Middle Pane (Active Visualization) */}
                            <div className="md:col-span-5 bg-white dark:bg-canvas-night p-5 flex flex-col justify-between border-r border-hairline dark:border-canvas-night-soft transition-colors duration-200">
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-ink dark:text-white font-medium">Interactive Graph</span>
                                        <span className="text-[10px] text-primary-deep dark:text-primary">Bubble Sort</span>
                                    </div>
                                    
                                    {/* Vertical Bar Chart */}
                                    <div className="h-44 flex items-end justify-center gap-1.5 bg-canvas-soft dark:bg-[#171717] rounded-sm p-4 border border-hairline dark:border-canvas-night-soft transition-colors duration-200">
                                        {mockArray.map((value, idx) => {
                                            let barBg = "bg-hairline-strong dark:bg-ink-mute";
                                            if (idx === mockActiveIndex) barBg = "bg-accent-purple"; // Purple (Active)
                                            if (idx === mockActiveIndex + 1) barBg = "bg-accent-tomato"; // Tomato Red (Swapping)
                                            if (mockActiveIndex === 0 && Math.random() > 0.8) barBg = "bg-primary"; // Primary (Done)
                                            
                                            return (
                                                <div
                                                    key={idx}
                                                    className={`${barBg} rounded-t-sm w-8 transition-all duration-300 relative flex items-end justify-center`}
                                                    style={{ height: `${value}%` }}
                                                >
                                                    <span className="text-[9px] text-white font-bold mb-1">{value}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Live Terminal Feed */}
                                <div className="bg-canvas-soft dark:bg-[#171717] border border-hairline dark:border-canvas-night-soft rounded-sm p-3 font-mono text-[10px] text-ink-mute dark:text-[#808080] transition-colors duration-200">
                                    <span className="text-primary-deep dark:text-primary font-bold">$</span> {mockStatus}
                                </div>
                            </div>

                            {/* Right Pane (Code Block) */}
                            <div className="md:col-span-4 bg-canvas-soft dark:bg-[#171717] p-5 flex flex-col justify-between border-l border-hairline dark:border-canvas-night-soft transition-colors duration-200">
                                <div>
                                    <div className="flex items-center justify-between text-ink-mute dark:text-ink-mute-2 mb-3">
                                        <span>pseudocode.py</span>
                                        <MdCode size={14} className="text-ink dark:text-white" />
                                    </div>
                                    <pre className="text-[10px] text-ink-secondary dark:text-ink-mute-2 leading-relaxed overflow-x-auto whitespace-pre font-mono">
{`def bubbleSort(arr):
  n = len(arr)
  for i in range(n):
    swapped = False
    for j in range(0, n-i-1):
      if arr[j] > arr[j+1]:
        arr[j], arr[j+1] = arr[j+1], arr[j]
        swapped = True
    if not swapped:
      break`}
                                    </pre>
                                </div>
                                <div className="flex items-center gap-2 pt-3 border-t border-hairline dark:border-canvas-night-soft text-[10px] text-ink-mute dark:text-ink-mute-2 transition-colors duration-200">
                                    <MdAutoGraph className="text-primary-deep dark:text-primary" /> Complexity: O(n²)
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Categories Grid Section */}
                <section id="categories" className="w-full max-w-7xl mx-auto px-6 py-12 border-t border-hairline-cool dark:border-canvas-night-soft">
                    <h2 className="text-3xl font-medium tracking-tight text-ink dark:text-white mb-12 text-center">
                        Explore Visualizations
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Sorting Card */}
                        <div className="bg-white dark:bg-[#1a1a1a] border border-hairline dark:border-canvas-night-soft p-8 rounded-lg flex flex-col shadow-sm hover:border-hairline-strong dark:hover:border-hairline transition-all duration-200">
                            <div className="w-10 h-10 rounded-sm bg-canvas-soft dark:bg-canvas-night border border-hairline dark:border-canvas-night-soft flex items-center justify-center mb-6">
                                <FaSort className="text-lg text-ink dark:text-white" />
                            </div>
                            <h3 className="text-xl font-medium text-ink dark:text-white mb-3">Sorting Algorithms</h3>
                            <p className="text-sm text-ink-mute dark:text-ink-mute-2 leading-relaxed mb-6">
                                Watch sorting algorithms sort datasets in real-time. Adjust speeds, input custom numbers, and compare standard O(n log n) processes.
                            </p>
                            <ul className="space-y-2 mb-8 text-sm text-ink-secondary dark:text-ink-mute-2 self-start">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Bubble Sort & Selection Sort
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Merge Sort & Quicksort
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Heap Sort & Bucket Sort
                                </li>
                            </ul>
                            <div className="mt-auto pt-4 border-t border-hairline-cool dark:border-canvas-night-soft">
                                <Link href="/sorting" className="text-sm font-medium text-ink dark:text-white hover:text-primary transition-colors flex items-center gap-1">
                                    Explore Sorting →
                                </Link>
                            </div>
                        </div>

                        {/* Searching Card */}
                        <div className="bg-white dark:bg-[#1a1a1a] border border-hairline dark:border-canvas-night-soft p-8 rounded-lg flex flex-col shadow-sm hover:border-hairline-strong dark:hover:border-hairline transition-all duration-200">
                            <div className="w-10 h-10 rounded-sm bg-canvas-soft dark:bg-canvas-night border border-hairline dark:border-canvas-night-soft flex items-center justify-center mb-6">
                                <FaSearch className="text-lg text-ink dark:text-white" />
                            </div>
                            <h3 className="text-xl font-medium text-ink dark:text-white mb-3">Searching Algorithms</h3>
                            <p className="text-sm text-ink-mute dark:text-ink-mute-2 leading-relaxed mb-6">
                                Trace lookups, divide and conquer splits, and path traversals step-by-step. Visualize binary bounds and depth traversal.
                            </p>
                            <ul className="space-y-2 mb-8 text-sm text-ink-secondary dark:text-ink-mute-2 self-start">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Binary Search & Linear Search
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Jump Search & Exponential Search
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Depth-First & Breadth-First Graph Traversal
                                </li>
                            </ul>
                            <div className="mt-auto pt-4 border-t border-hairline-cool dark:border-canvas-night-soft">
                                <Link href="/searching" className="text-sm font-medium text-ink dark:text-white hover:text-primary transition-colors flex items-center gap-1">
                                    Explore Searching →
                                </Link>
                            </div>
                        </div>

                        {/* Data Structures Card */}
                        <div className="bg-white dark:bg-[#1a1a1a] border border-hairline dark:border-canvas-night-soft p-8 rounded-lg flex flex-col shadow-sm hover:border-hairline-strong dark:hover:border-hairline transition-all duration-200">
                            <div className="w-10 h-10 rounded-sm bg-canvas-soft dark:bg-canvas-night border border-hairline dark:border-canvas-night-soft flex items-center justify-center mb-6">
                                <FaTable className="text-lg text-ink dark:text-white" />
                            </div>
                            <h3 className="text-xl font-medium text-ink dark:text-white mb-3">Data Structures</h3>
                            <p className="text-sm text-ink-mute dark:text-ink-mute-2 leading-relaxed mb-6">
                                Visualize operations on lists, nodes, and trees. Perform interactive insertion, deletions, and tree re-balancing in memory.
                            </p>
                            <ul className="space-y-2 mb-8 text-sm text-ink-secondary dark:text-ink-mute-2 self-start">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Array & Hash Table Blocks
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Stack & Queue Operations
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Linked List & Binary Search Trees
                                </li>
                            </ul>
                            <div className="mt-auto pt-4 border-t border-hairline-cool dark:border-canvas-night-soft">
                                <Link href="/basic_dsa" className="text-sm font-medium text-ink dark:text-white hover:text-primary transition-colors flex items-center gap-1">
                                    Explore Data Structures →
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="bg-canvas-soft dark:bg-[#1a1a1a] border-t border-b border-hairline-cool dark:border-canvas-night-soft py-20">
                    <div className="w-full max-w-7xl mx-auto px-6">
                        <div className="text-center max-w-2xl mx-auto mb-16">
                            <h2 className="text-3xl font-medium tracking-tight text-ink dark:text-white mb-4">
                                Engine Specifications
                            </h2>
                            <p className="text-sm text-ink-mute dark:text-ink-mute-2">
                                A framework focused on technical precision, control, and code-level inspection.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                            {[
                                {
                                    icon: <MdSpeed size={24} className="text-ink dark:text-white" />,
                                    title: "Interactive Speed Controls",
                                    desc: "Adjust array sizing and step-delays on the fly. Pause executions to trace exact computational iterations."
                                },
                                {
                                    icon: <MdCode size={24} className="text-ink dark:text-white" />,
                                    title: "Pseudocode & Math Analysis",
                                    desc: "Read simplified code outlines side-by-side with variables. Explore best, worst, and average complexities."
                                },
                                {
                                    icon: <FaSync size={20} className="text-ink dark:text-white" />,
                                    title: "Custom Data Inputs",
                                    desc: "Run visualizers with your own test arrays, negative variables, or character sets. Build custom edge cases."
                                }
                            ].map((feat, idx) => (
                                <div key={idx} className="flex gap-4">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-sm bg-canvas dark:bg-canvas-night border border-hairline-strong dark:border-canvas-night-soft flex items-center justify-center shadow-sm">
                                        {feat.icon}
                                    </div>
                                    <div>
                                        <h4 className="text-base font-semibold text-ink dark:text-white mb-2">{feat.title}</h4>
                                        <p className="text-xs text-ink-mute dark:text-ink-mute-2 leading-relaxed">{feat.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Footer Component */}
                <footer className="bg-canvas dark:bg-canvas-night border-t border-hairline-cool dark:border-canvas-night-soft py-16">
                    <div className="w-full max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-sm bg-ink dark:bg-white flex items-center justify-center shadow-sm">
                                <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-primary dark:text-ink" stroke="currentColor" strokeWidth="2.5">
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium tracking-tight text-ink dark:text-white">
                                AlgoViz<span className="text-primary font-bold">.</span>
                            </span>
                        </div>
                        <p className="text-xs text-ink-mute dark:text-ink-mute-2">
                            &copy; {new Date().getFullYear()} AlgoVizTool. Built with React and Tailwind CSS.
                        </p>
                        <div className="flex items-center gap-4">
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-ink-mute dark:text-ink-mute-2 hover:text-ink dark:hover:text-white text-sm transition-colors">
                                <FaGithub />
                            </a>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
};

export default HomePage;