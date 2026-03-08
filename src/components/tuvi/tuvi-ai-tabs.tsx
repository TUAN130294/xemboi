'use client';

import { useState, useMemo, useEffect, useRef, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { fixMarkdownTables } from '@/lib/utils/fix-markdown-tables';
import { motion } from 'framer-motion';

interface TuViAiTabsProps {
    text: string;
    isStreaming: boolean;
}

interface TabSection {
    id: string;
    title: string;
    content: string;
}

/** Memoized markdown renderer — only re-renders when content actually changes */
const MemoizedMarkdown = memo(function MemoizedMarkdown({ content }: { content: string }) {
    const fixed = useMemo(() => fixMarkdownTables(content), [content]);
    return <ReactMarkdown remarkPlugins={[remarkGfm]}>{fixed}</ReactMarkdown>;
});

export function TuViAiTabs({ text, isStreaming }: TuViAiTabsProps) {
    const [activeTab, setActiveTab] = useState<string>('0');
    const [wasStreaming, setWasStreaming] = useState(false);
    const tabsRef = useRef<HTMLDivElement>(null);

    // Parse markdown into sections based on '## ' headers
    const sections = useMemo(() => {
        if (!text) return [];

        const parts = text.split(/(?=^## )/m);
        const parsed: TabSection[] = [];

        parts.forEach((part, index) => {
            if (!part.trim()) return;

            let title = "Mở Bài";
            let content = part;

            const match = part.match(/^##\s+(.+)$/m);
            if (match) {
                title = match[1].replace(/^\d+\.\s*/, '').trim();
            }

            if (!match && index === 0 && parts.length > 1) {
                title = "Lời Tựa";
            }

            // Simplify long titles for tabs
            let shortTitle = title;
            if (title.includes("TỔNG QUAN")) shortTitle = "Tổng Quan";
            else if (title.includes("TAM PHƯƠNG TỨ CHÍNH") || title.includes("Sự nghiệp")) shortTitle = "Đường Đời";
            else if (title.includes("LỤC THÂN") || title.includes("quan hệ")) shortTitle = "Nhân Duyên";
            else if (title.includes("VẬN HẠN NĂM") || title.includes("NĂM HIỆN TẠI")) shortTitle = "Lưu Niên";
            else if (title.includes("VẬN HẠN") || title.includes("Đại vận")) shortTitle = "Đại Vận";
            else if (title.includes("HÓA GIẢI") || title.includes("CẨM NANG")) shortTitle = "Hóa Giải";

            parsed.push({
                id: String(index),
                title: shortTitle,
                content: part.trim()
            });
        });

        return parsed;
    }, [text]);

    // Auto-switch to the newest tab during streaming
    useEffect(() => {
        if (isStreaming && sections.length > 0) {
            const latestTabId = sections[sections.length - 1].id;
            if (activeTab !== latestTabId) {
                setActiveTab(latestTabId);
            }
        }

        // When streaming JUST finished, return to the first tab
        if (wasStreaming && !isStreaming && sections.length > 0) {
            setActiveTab(sections[0].id);
        }

        setWasStreaming(isStreaming);
    }, [sections.length, isStreaming, wasStreaming, activeTab]);

    if (!sections.length) return null;

    return (
        <div className="w-full flex flex-col items-center" ref={tabsRef}>
            {/* Tab Navigation */}
            <div className="flex flex-wrap justify-center gap-2 mb-8 z-50 sticky top-4 bg-cosmic-900/80 backdrop-blur-md px-4 py-3 border border-mystic-500/20 rounded-3xl shadow-xl">
                {sections.map((section) => {
                    const isActive = activeTab === section.id;
                    return (
                        <button
                            key={section.id}
                            onClick={() => {
                                setActiveTab(section.id);
                                if (tabsRef.current) {
                                    const y = tabsRef.current.getBoundingClientRect().top + window.scrollY - 120;
                                    window.scrollTo({ top: y, behavior: 'smooth' });
                                }
                            }}
                            className="relative px-4 py-2 text-xs md:text-sm md:px-5 md:py-2.5 rounded-full font-serif font-bold tracking-widest uppercase transition-all duration-300"
                            style={{
                                color: isActive ? "var(--gold-400)" : "var(--star-200)",
                                background: isActive ? "rgba(212,168,83,0.15)" : "rgba(10,11,26,0.6)",
                                border: `1px solid ${isActive ? 'rgba(212,168,83,0.5)' : 'rgba(139,92,246,0.2)'}`,
                                boxShadow: isActive ? "0 4px 20px rgba(212,168,83,0.15)" : "none",
                            }}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="tuvi-active-tab-glow"
                                    className="absolute inset-0 bg-gold-400/10 rounded-full"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <span className="relative z-10">{section.title}</span>
                        </button>
                    );
                })}
            </div>

            {/* Tab Content — ALL tabs rendered, only active one visible (CSS toggle) */}
            <div className="relative w-full rounded-[2rem] p-[1px] overflow-hidden">
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: "linear-gradient(135deg, rgba(212,168,83,0.3) 0%, rgba(139,92,246,0.2) 50%, rgba(212,168,83,0.3) 100%)",
                    }}
                />

                <div
                    className="relative w-full h-full rounded-[23px] flex flex-col bg-cosmic-950/90"
                    style={{ backdropFilter: "blur(20px)" }}
                >
                    <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 leading-relaxed text-[14px] sm:text-[16px] md:text-[17px] font-sans min-h-[300px] sm:min-h-[400px]" style={{ color: "var(--star-200)" }}>
                        {sections.map((section) => {
                            const isActive = activeTab === section.id;
                            const isLastSection = section.id === sections[sections.length - 1].id;

                            return (
                                <div
                                    key={section.id}
                                    className={`prose prose-invert max-w-none 
                                        prose-p:my-5 prose-p:leading-[1.8]
                                        prose-headings:my-8 prose-headings:font-serif prose-headings:font-bold prose-headings:text-gold-400 prose-headings:border-b prose-headings:border-white/5 prose-headings:pb-3
                                        prose-h3:text-rose-300 prose-h3:text-xl prose-h3:border-none
                                        prose-li:my-3 prose-ul:my-5 prose-ul:list-disc prose-ul:pl-6
                                        prose-strong:text-amber-200 prose-strong:font-bold prose-strong:tracking-wide`}
                                    style={{ display: isActive ? 'block' : 'none' }}
                                >
                                    <MemoizedMarkdown content={section.content} />
                                    {isStreaming && isActive && isLastSection && (
                                        <span
                                            className="inline-block w-1.5 h-5 ml-1 align-middle animate-pulse"
                                            style={{ background: "var(--gold-400)" }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
