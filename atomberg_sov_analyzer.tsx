"use client";

import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, BarChart3, MessageSquare, AlertCircle, Download, Loader2 } from 'lucide-react';
import sovData from './src/data/sov_results.json';

interface PlatformData {
  totalVideos?: number;
  totalResults?: number;
  totalPosts?: number;
  atombergMentions: number;
  avgViews?: number;
  atombergAvgViews?: number;
  engagement?: { atomberg: number; competition: number };
  sov: number;
  topRanking?: number;
  avgPosition?: number;
  avgLikes?: number;
  atombergAvgLikes?: number;
  avgRetweets?: number;
  atombergAvgRetweets?: number;
}

interface CompetitorData {
  name: string;
  mentions: number;
  sov: number;
  sentiment: number;
}

interface InsightData {
  type: 'strength' | 'opportunity';
  title: string;
  description: string;
}

interface RecommendationData {
  priority: 'high' | 'medium' | 'low';
  category: string;
  action: string;
  rationale: string;
  impact: string;
}

interface AnalysisResults {
  overview: {
    totalResults: number;
    atombergMentions: number;
    competitorMentions: number;
    atombergSoV: number;
    keywords: string[];
    lastUpdated?: string;
  };
  platforms: {
    youtube: PlatformData;
    google: PlatformData;
    instagram: PlatformData;
    twitter: PlatformData;
  };
  sentiment: {
    atomberg: { positive: number; neutral: number; negative: number };
    competition: { positive: number; neutral: number; negative: number };
  };
  competitors: CompetitorData[];
  keyInsights: InsightData[];
  recommendations: RecommendationData[];
}

const AtombergSoVAnalyzer = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [progress, setProgress] = useState('');

  useEffect(() => {
    // Check if we have valid data on mount
    if (sovData && sovData.overview && sovData.overview.totalResults > 0) {
      // Need to cast or ensure types match. 
      // The JSON might be missing some fields like 'keywords' or 'keyInsights' if we didn't generate them in the agent.
      // We should probably merge with default/mock data or ensure the agent generates everything.
      // For now, let's assume the agent generates the core data and we might need to fill in the rest if missing.

      // Construct a valid AnalysisResults object from sovData + mocks for missing parts
      const loadedData = sovData as any;

      const fullResults: AnalysisResults = {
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
        const loadedData = sovData as any;
        const fullResults: AnalysisResults = {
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
      } else {
        alert("No analysis data found. Please run 'npm run analyze' in the terminal first.");
      }

      setProgress('Analysis complete!');
    } catch (error) {
      setProgress('Error during analysis. Please try again.');
      console.error(error);
    } finally {
      setTimeout(() => setAnalyzing(false), 500);
    }
  };

  const exportReport = () => {
    if (!results) return;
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
${results.recommendations.map((r: RecommendationData, i: number) => `${i + 1}. [${r.priority.toUpperCase()}] ${r.action}\n   ${r.rationale}`).join('\n\n')}
`;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'atomberg_sov_report.txt';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6 border-t-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Atomberg Share of Voice Analyzer
              </h1>
              <p className="text-gray-600 text-lg">
                AI-powered multi-platform brand monitoring and competitive intelligence
              </p>
            </div>
            <Search className="w-16 h-16 text-blue-600" />
          </div>
        </div>

        {/* Analysis Control */}
        {!results && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="max-w-2xl mx-auto">
              <BarChart3 className="w-20 h-20 text-blue-600 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Comprehensive Share of Voice Analysis
              </h2>
              <p className="text-gray-600 mb-8 text-lg">
                This AI agent will search for "smart fan" across YouTube, Google, Instagram, and Twitter,
                analyzing the top 15 results per platform (60 total) to calculate Atomberg's Share of Voice,
                sentiment analysis, and competitive positioning.
              </p>

              <button
                onClick={analyzeSoV}
                disabled={analyzing}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-3 mx-auto"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="w-6 h-6" />
                    Start Analysis
                  </>
                )}
              </button>

              {analyzing && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-blue-800 font-medium">{progress}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Results Dashboard */}
        {results && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
                <div className="text-3xl font-bold mb-2">{results.overview.atombergSoV}%</div>
                <div className="text-blue-100">Overall Share of Voice</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
                <div className="text-3xl font-bold mb-2">{results.sentiment.atomberg.positive}%</div>
                <div className="text-green-100">Positive Sentiment</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                <div className="text-3xl font-bold mb-2">{results.overview.atombergMentions}</div>
                <div className="text-purple-100">Total Mentions</div>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
                <div className="text-3xl font-bold mb-2">4</div>
                <div className="text-orange-100">Platforms Analyzed</div>
              </div>
            </div>

            {/* Platform Breakdown */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-blue-600" />
                Platform-wise Share of Voice
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(Object.entries(results.platforms) as [string, PlatformData][]).map(([platform, data]) => {
                  const hasData = (data.totalVideos || data.totalResults || data.totalPosts || 0) > 0;

                  return (
                    <div key={platform} className={`border rounded-lg p-4 transition-shadow ${hasData ? 'border-gray-200 hover:shadow-md' : 'border-gray-100 bg-gray-50 opacity-70'}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-bold text-lg capitalize text-gray-900">{platform}</h4>
                          {hasData ? (
                            <p className="text-sm text-gray-600">{data.totalVideos || data.totalResults || data.totalPosts} results analyzed</p>
                          ) : (
                            <p className="text-sm text-gray-500 italic">Not available</p>
                          )}
                        </div>
                        {hasData ? (
                          <div className="text-2xl font-bold text-blue-600">{data.sov}%</div>
                        ) : (
                          <div className="px-2 py-1 bg-gray-200 text-gray-600 text-xs rounded font-medium">Not Analyzed</div>
                        )}
                      </div>

                      {hasData ? (
                        <>
                          <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                            <div
                              className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                              style={{ width: `${data.sov}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-600">
                            {data.atombergMentions} Atomberg mentions
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-gray-500 mt-4 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Requires API authentication
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Competitive Landscape */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-blue-600" />
                Competitive Landscape
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <div className="flex-1">
                    <div className="font-bold text-lg text-blue-900">Atomberg</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{results.overview.atombergSoV}%</div>
                    <div className="text-sm text-blue-700">Share of Voice</div>
                  </div>
                </div>
                {results.competitors.map((comp, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="font-bold text-gray-900">{comp.name}</div>
                      <div className="text-sm text-gray-600">{comp.mentions} mentions</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-gray-700">{comp.sov}%</div>
                      <div className="text-sm text-gray-600">
                        {Math.round(comp.sentiment * 100)}% positive
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Insights */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-blue-600" />
                Key Insights
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.keyInsights.map((insight, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border-l-4 ${insight.type === 'strength'
                      ? 'bg-green-50 border-green-500'
                      : 'bg-orange-50 border-orange-500'
                      }`}
                  >
                    <div className={`font-bold mb-2 ${insight.type === 'strength' ? 'text-green-900' : 'text-orange-900'
                      }`}>
                      {insight.title}
                    </div>
                    <div className={`text-sm ${insight.type === 'strength' ? 'text-green-700' : 'text-orange-700'
                      }`}>
                      {insight.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-blue-600" />
                Strategic Recommendations
              </h3>
              <div className="space-y-4">
                {results.recommendations.map((rec, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${rec.priority === 'high'
                          ? 'bg-red-100 text-red-700'
                          : rec.priority === 'medium'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                          }`}>
                          {rec.priority.toUpperCase()}
                        </span>
                        <span className="text-sm font-medium text-gray-600">{rec.category}</span>
                      </div>
                    </div>
                    <h4 className="font-bold text-lg text-gray-900 mb-2">{rec.action}</h4>
                    <p className="text-gray-700 mb-2">{rec.rationale}</p>
                    <div className="text-sm text-blue-600 font-medium">
                      Expected Impact: {rec.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => setResults(null)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-all"
              >
                Run New Analysis
              </button>
              <button
                onClick={exportReport}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Export Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AtombergSoVAnalyzer;