"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Search, TrendingUp, BarChart3, MessageSquare, AlertCircle, Download, Loader2 } from 'lucide-react';
import sovData from './src/data/sov_results.json';
const AtombergSoVAnalyzer = () => {
    const [analyzing, setAnalyzing] = useState(false);
    const [results, setResults] = useState(null);
    const [progress, setProgress] = useState('');
    useEffect(() => {
        // Check if we have valid data on mount
        if (sovData && sovData.overview && sovData.overview.totalResults > 0) {
            // Need to cast or ensure types match. 
            // The JSON might be missing some fields like 'keywords' or 'keyInsights' if we didn't generate them in the agent.
            // We should probably merge with default/mock data or ensure the agent generates everything.
            // For now, let's assume the agent generates the core data and we might need to fill in the rest if missing.
            // Construct a valid AnalysisResults object from sovData + mocks for missing parts
            const loadedData = sovData;
            const fullResults = {
                overview: {
                    ...loadedData.overview,
                    keywords: ['smart fan', 'ceiling fan', 'energy efficient fan', 'BLDC fan']
                },
                platforms: loadedData.platforms,
                sentiment: loadedData.sentiment,
                competitors: loadedData.competitors,
                // Mock insights/recommendations for now as the agent doesn't generate them yet
                keyInsights: [
                    {
                        type: 'strength',
                        title: 'Data Analysis Complete',
                        description: `Analyzed ${loadedData.overview.totalResults} search results.`
                    }
                ],
                recommendations: [
                    {
                        priority: 'medium',
                        category: 'General',
                        action: 'Review latest search results',
                        rationale: 'New data available from analysis',
                        impact: 'Stay updated with market trends'
                    }
                ]
            };
            setResults(fullResults);
        }
    }, []);
    const analyzeSoV = async () => {
        setAnalyzing(true);
        setProgress('Initializing analysis...');
        try {
            // Simulate multi-step analysis process (visual feedback for the user)
            const steps = [
                'Reading latest agent data...',
                'Processing search results...',
                'Calculating Share of Voice...',
                'Finalizing report...'
            ];
            for (let i = 0; i < steps.length; i++) {
                setProgress(steps[i]);
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            // Re-load data (in case file changed)
            // In a real app we'd fetch an API. Here we rely on the import. 
            // Note: Vite HMR might handle the update if the JSON file changes.
            if (sovData && sovData.overview.totalResults > 0) {
                const loadedData = sovData;
                const fullResults = {
                    overview: {
                        ...loadedData.overview,
                        keywords: ['smart fan', 'ceiling fan', 'energy efficient fan', 'BLDC fan']
                    },
                    platforms: loadedData.platforms,
                    sentiment: loadedData.sentiment,
                    competitors: loadedData.competitors,
                    keyInsights: loadedData.keyInsights || [
                        {
                            type: 'strength',
                            title: 'Data Analysis Complete',
                            description: `Analyzed ${loadedData.overview.totalResults} search results.`
                        }
                    ],
                    recommendations: loadedData.recommendations || [
                        {
                            priority: 'medium',
                            category: 'General',
                            action: 'Review latest search results',
                            rationale: 'New data available from analysis',
                            impact: 'Stay updated with market trends'
                        }
                    ]
                };
                setResults(fullResults);
            }
            else {
                alert("No analysis data found. Please run 'npm run analyze' in the terminal first.");
            }
            setProgress('Analysis complete!');
        }
        catch (error) {
            setProgress('Error during analysis. Please try again.');
            console.error(error);
        }
        finally {
            setTimeout(() => setAnalyzing(false), 500);
        }
    };
    const exportReport = () => {
        if (!results)
            return;
        const report = `ATOMBERG SHARE OF VOICE ANALYSIS REPORT
Generated: ${new Date().toLocaleDateString()}

EXECUTIVE SUMMARY
Total Results Analyzed: ${results.overview.totalResults}
Atomberg Share of Voice: ${results.overview.atombergSoV}%
Overall Sentiment: ${results.sentiment.atomberg.positive}% Positive

PLATFORM BREAKDOWN
YouTube: ${results.platforms.youtube.sov}% SoV
Google: ${results.platforms.google.sov}% SoV
Instagram: ${results.platforms.instagram.sov}% SoV
Twitter: ${results.platforms.twitter.sov}% SoV

TOP RECOMMENDATIONS
${results.recommendations.map((r, i) => `${i + 1}. [${r.priority.toUpperCase()}] ${r.action}\n   ${r.rationale}`).join('\n\n')}
`;
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'atomberg_sov_report.txt';
        a.click();
    };
    return (_jsx("div", { className: "min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsx("div", { className: "bg-white rounded-2xl shadow-lg p-8 mb-6 border-t-4 border-blue-600", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl font-bold text-gray-900 mb-2", children: "Atomberg Share of Voice Analyzer" }), _jsx("p", { className: "text-gray-600 text-lg", children: "AI-powered multi-platform brand monitoring and competitive intelligence" })] }), _jsx(Search, { className: "w-16 h-16 text-blue-600" })] }) }), !results && (_jsx("div", { className: "bg-white rounded-2xl shadow-lg p-12 text-center", children: _jsxs("div", { className: "max-w-2xl mx-auto", children: [_jsx(BarChart3, { className: "w-20 h-20 text-blue-600 mx-auto mb-6" }), _jsx("h2", { className: "text-3xl font-bold text-gray-900 mb-4", children: "Comprehensive Share of Voice Analysis" }), _jsx("p", { className: "text-gray-600 mb-8 text-lg", children: "This AI agent will search for \"smart fan\" across YouTube, Google, Instagram, and Twitter, analyzing the top 15 results per platform (60 total) to calculate Atomberg's Share of Voice, sentiment analysis, and competitive positioning." }), _jsx("button", { onClick: analyzeSoV, disabled: analyzing, className: "bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-3 mx-auto", children: analyzing ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-6 h-6 animate-spin" }), "Analyzing..."] })) : (_jsxs(_Fragment, { children: [_jsx(Search, { className: "w-6 h-6" }), "Start Analysis"] })) }), analyzing && (_jsx("div", { className: "mt-6 p-4 bg-blue-50 rounded-lg", children: _jsx("p", { className: "text-blue-800 font-medium", children: progress }) }))] }) })), results && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsxs("div", { className: "bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg", children: [_jsxs("div", { className: "text-3xl font-bold mb-2", children: [results.overview.atombergSoV, "%"] }), _jsx("div", { className: "text-blue-100", children: "Overall Share of Voice" })] }), _jsxs("div", { className: "bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg", children: [_jsxs("div", { className: "text-3xl font-bold mb-2", children: [results.sentiment.atomberg.positive, "%"] }), _jsx("div", { className: "text-green-100", children: "Positive Sentiment" })] }), _jsxs("div", { className: "bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg", children: [_jsx("div", { className: "text-3xl font-bold mb-2", children: results.overview.atombergMentions }), _jsx("div", { className: "text-purple-100", children: "Total Mentions" })] }), _jsxs("div", { className: "bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg", children: [_jsx("div", { className: "text-3xl font-bold mb-2", children: "4" }), _jsx("div", { className: "text-orange-100", children: "Platforms Analyzed" })] })] }), _jsxs("div", { className: "bg-white rounded-2xl shadow-lg p-6", children: [_jsxs("h3", { className: "text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2", children: [_jsx(TrendingUp, { className: "w-6 h-6 text-blue-600" }), "Platform-wise Share of Voice"] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: Object.entries(results.platforms).map(([platform, data]) => {
                                        const hasData = (data.totalVideos || data.totalResults || data.totalPosts || 0) > 0;
                                        return (_jsxs("div", { className: `border rounded-lg p-4 transition-shadow ${hasData ? 'border-gray-200 hover:shadow-md' : 'border-gray-100 bg-gray-50 opacity-70'}`, children: [_jsxs("div", { className: "flex justify-between items-start mb-3", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-bold text-lg capitalize text-gray-900", children: platform }), hasData ? (_jsxs("p", { className: "text-sm text-gray-600", children: [data.totalVideos || data.totalResults || data.totalPosts, " results analyzed"] })) : (_jsx("p", { className: "text-sm text-gray-500 italic", children: "Not available" }))] }), hasData ? (_jsxs("div", { className: "text-2xl font-bold text-blue-600", children: [data.sov, "%"] })) : (_jsx("div", { className: "px-2 py-1 bg-gray-200 text-gray-600 text-xs rounded font-medium", children: "Not Analyzed" }))] }), hasData ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "w-full bg-gray-200 rounded-full h-3 mb-2", children: _jsx("div", { className: "bg-blue-600 h-3 rounded-full transition-all duration-500", style: { width: `${data.sov}%` } }) }), _jsxs("div", { className: "text-xs text-gray-600", children: [data.atombergMentions, " Atomberg mentions"] })] })) : (_jsxs("div", { className: "text-xs text-gray-500 mt-4 flex items-center gap-1", children: [_jsx(AlertCircle, { className: "w-3 h-3" }), "Requires API authentication"] }))] }, platform));
                                    }) })] }), _jsxs("div", { className: "bg-white rounded-2xl shadow-lg p-6", children: [_jsxs("h3", { className: "text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2", children: [_jsx(BarChart3, { className: "w-6 h-6 text-blue-600" }), "Competitive Landscape"] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center gap-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200", children: [_jsx("div", { className: "flex-1", children: _jsx("div", { className: "font-bold text-lg text-blue-900", children: "Atomberg" }) }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: "text-2xl font-bold text-blue-600", children: [results.overview.atombergSoV, "%"] }), _jsx("div", { className: "text-sm text-blue-700", children: "Share of Voice" })] })] }), results.competitors.map((comp, idx) => (_jsxs("div", { className: "flex items-center gap-4 p-4 bg-gray-50 rounded-lg", children: [_jsxs("div", { className: "flex-1", children: [_jsx("div", { className: "font-bold text-gray-900", children: comp.name }), _jsxs("div", { className: "text-sm text-gray-600", children: [comp.mentions, " mentions"] })] }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: "text-xl font-bold text-gray-700", children: [comp.sov, "%"] }), _jsxs("div", { className: "text-sm text-gray-600", children: [Math.round(comp.sentiment * 100), "% positive"] })] })] }, idx)))] })] }), _jsxs("div", { className: "bg-white rounded-2xl shadow-lg p-6", children: [_jsxs("h3", { className: "text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2", children: [_jsx(MessageSquare, { className: "w-6 h-6 text-blue-600" }), "Key Insights"] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: results.keyInsights.map((insight, idx) => (_jsxs("div", { className: `p-4 rounded-lg border-l-4 ${insight.type === 'strength'
                                            ? 'bg-green-50 border-green-500'
                                            : 'bg-orange-50 border-orange-500'}`, children: [_jsx("div", { className: `font-bold mb-2 ${insight.type === 'strength' ? 'text-green-900' : 'text-orange-900'}`, children: insight.title }), _jsx("div", { className: `text-sm ${insight.type === 'strength' ? 'text-green-700' : 'text-orange-700'}`, children: insight.description })] }, idx))) })] }), _jsxs("div", { className: "bg-white rounded-2xl shadow-lg p-6", children: [_jsxs("h3", { className: "text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2", children: [_jsx(AlertCircle, { className: "w-6 h-6 text-blue-600" }), "Strategic Recommendations"] }), _jsx("div", { className: "space-y-4", children: results.recommendations.map((rec, idx) => (_jsxs("div", { className: "border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow", children: [_jsx("div", { className: "flex items-start justify-between mb-3", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: `px-3 py-1 rounded-full text-xs font-bold ${rec.priority === 'high'
                                                                ? 'bg-red-100 text-red-700'
                                                                : rec.priority === 'medium'
                                                                    ? 'bg-yellow-100 text-yellow-700'
                                                                    : 'bg-green-100 text-green-700'}`, children: rec.priority.toUpperCase() }), _jsx("span", { className: "text-sm font-medium text-gray-600", children: rec.category })] }) }), _jsx("h4", { className: "font-bold text-lg text-gray-900 mb-2", children: rec.action }), _jsx("p", { className: "text-gray-700 mb-2", children: rec.rationale }), _jsxs("div", { className: "text-sm text-blue-600 font-medium", children: ["Expected Impact: ", rec.impact] })] }, idx))) })] }), _jsxs("div", { className: "flex gap-4", children: [_jsx("button", { onClick: () => setResults(null), className: "flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-all", children: "Run New Analysis" }), _jsxs("button", { onClick: exportReport, className: "flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2", children: [_jsx(Download, { className: "w-5 h-5" }), "Export Report"] })] })] }))] }) }));
};
export default AtombergSoVAnalyzer;
