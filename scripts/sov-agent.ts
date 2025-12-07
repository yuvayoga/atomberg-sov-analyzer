
import puppeteer from 'puppeteer';
import Sentiment from 'sentiment';
import fs from 'fs';
import path from 'path';

// Interfaces
interface SearchResult {
    title: string;
    link: string;
    snippet: string;
    source: 'Google' | 'YouTube' | 'Instagram' | 'Twitter';
    views?: number; // New field for engagement
}

interface InsightData {
    type: 'strength' | 'weakness' | 'opportunity' | 'threat';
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

interface AnalysisResult {
    overview: {
        totalResults: number;
        atombergMentions: number;
        competitorMentions: number;
        atombergSoV: number;
        lastUpdated: string;
    };
    platforms: {
        [key: string]: {
            totalResults: number;
            atombergMentions: number;
            sov: number;
            engagement?: { // New field
                atomberg: number;
                competition: number;
            };
        };
    };
    sentiment: {
        atomberg: { positive: number; neutral: number; negative: number };
        competition: { positive: number; neutral: number; negative: number };
    };
    competitors: { name: string; mentions: number; sov: number; sentiment: number }[];
    keyInsights: InsightData[]; // New field
    recommendations: RecommendationData[]; // New field
}

const COMPETITORS = ['Havells', 'Orient', 'Crompton', 'Polycab', 'Usha'];
const KEYWORDS = [
    'ceiling fan',
    'best ceiling fan',
    'bldc fan',
    'smart fan',
    'remote control fan',
    'atomberg',
    'atomberg fan'
];

async function searchDuckDuckGo(query: string): Promise<SearchResult[]> {
    console.log(`Searching DuckDuckGo for: "${query}"...`);
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();

    // Listen to console logs from the page
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

    try {
        await page.goto(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, { waitUntil: 'networkidle2' });

        const results = await page.evaluate(() => {
            const items: any[] = [];
            const searchResults = document.querySelectorAll('.result');

            searchResults.forEach((result) => {
                const titleElement = result.querySelector('.result__title a');
                const snippetElement = result.querySelector('.result__snippet');

                if (titleElement) {
                    const item = {
                        title: titleElement.textContent?.trim() || '',
                        link: titleElement.getAttribute('href') || '',
                        snippet: snippetElement ? snippetElement.textContent?.trim() || '' : '',
                        source: 'Google' // Keeping source as Google for UI consistency
                    };
                    items.push(item);
                    if (items.length <= 3) console.log(`Extracted: ${JSON.stringify(item)}`);
                }
            });
            return items;
        });

        console.log(`Found ${results.length} results for "${query}"`);
        await browser.close();
        return results;
    } catch (error) {
        console.error('Error scraping DuckDuckGo:', error);
        await browser.close();
        return [];
    }
}

async function searchPlatform(platformName: 'Instagram' | 'Twitter', domain: string, query: string): Promise<SearchResult[]> {
    const fullQuery = `site:${domain} ${query}`;
    console.log(`Searching ${platformName} via DuckDuckGo for: "${fullQuery}"...`);
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

    try {
        await page.goto(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(fullQuery)}`, { waitUntil: 'networkidle2' });

        const results = await page.evaluate((source) => {
            const items: any[] = [];
            const searchResults = document.querySelectorAll('.result');

            searchResults.forEach((result) => {
                const titleElement = result.querySelector('.result__title a');
                const snippetElement = result.querySelector('.result__snippet');

                if (titleElement) {
                    const item = {
                        title: titleElement.textContent?.trim() || '',
                        link: titleElement.getAttribute('href') || '',
                        snippet: snippetElement ? snippetElement.textContent?.trim() || '' : '',
                        source: source
                    };
                    items.push(item);
                }
            });
            return items;
        }, platformName);

        console.log(`Found ${results.length} ${platformName} results for "${query}"`);
        await browser.close();
        return results;
    } catch (error) {
        console.error(`Error scraping ${platformName}:`, error);
        await browser.close();
        return [];
    }
}

async function searchYouTube(query: string): Promise<SearchResult[]> {
    console.log(`Searching YouTube for: "${query}"...`);
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

    try {
        await page.goto(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, { waitUntil: 'networkidle2' });

        const results = await page.evaluate(() => {
            const items: any[] = [];
            const videoElements = document.querySelectorAll('ytd-video-renderer');

            videoElements.forEach((video) => {
                const titleElement = video.querySelector('#video-title');
                const channelElement = video.querySelector('.ytd-channel-name a');

                if (titleElement) {
                    // Extract views (e.g. "1.2M views", "50K views")
                    let views = 0;
                    const ariaLabel = titleElement.getAttribute('aria-label') || '';
                    const viewMatch = ariaLabel.match(/([\d,.]+[KMB]?)\s+views/i);

                    if (viewMatch) {
                        const viewStr = viewMatch[1].toUpperCase();
                        if (viewStr.includes('M')) views = parseFloat(viewStr) * 1000000;
                        else if (viewStr.includes('K')) views = parseFloat(viewStr) * 1000;
                        else views = parseFloat(viewStr.replace(/,/g, ''));
                    }

                    items.push({
                        title: titleElement.textContent?.trim() || '',
                        link: (titleElement as HTMLAnchorElement).href || '',
                        snippet: channelElement ? channelElement.textContent?.trim() || '' : '',
                        source: 'YouTube',
                        views: Math.round(views)
                    });
                }
            });
            return items;
        });

        console.log(`Found ${results.length} YouTube results for "${query}"`);
        await browser.close();
        return results;
    } catch (error) {
        console.error('Error scraping YouTube:', error);
        await browser.close();
        return [];
    }
}

function analyzeSentiment(text: string, sentimentAnalyzer: Sentiment) {
    const result = sentimentAnalyzer.analyze(text);
    if (result.score > 0) return 'positive';
    if (result.score < 0) return 'negative';
    return 'neutral';
}

async function runAnalysis() {
    const sentiment = new Sentiment();
    let allResults: SearchResult[] = [];

    // 1. Collect Data
    for (const keyword of KEYWORDS) {
        // Google/DuckDuckGo
        const googleResults = await searchDuckDuckGo(keyword);
        allResults = [...allResults, ...googleResults];

        // YouTube
        const youtubeResults = await searchYouTube(keyword);
        allResults = [...allResults, ...youtubeResults];

        // Instagram
        const instaResults = await searchPlatform('Instagram', 'instagram.com', keyword);
        allResults = [...allResults, ...instaResults];

        // Twitter
        const twitterResults = await searchPlatform('Twitter', 'twitter.com', keyword);
        allResults = [...allResults, ...twitterResults];

        // Add delay to be polite
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Remove duplicates
    allResults = allResults.filter((v, i, a) => a.findIndex(t => (t.link === v.link)) === i);

    console.log(`Total unique results collected: ${allResults.length}`);

    // 2. Analyze Data
    let atombergMentions = 0;
    let competitorMentions = 0;

    const sentimentCounts = {
        atomberg: { positive: 0, neutral: 0, negative: 0 },
        competition: { positive: 0, neutral: 0, negative: 0 }
    };

    const competitorStats: { [key: string]: { mentions: number, sentimentScore: number } } = {};
    COMPETITORS.forEach(c => competitorStats[c] = { mentions: 0, sentimentScore: 0 });

    allResults.forEach((result, index) => {
        const text = `${result.title} ${result.snippet}`.toLowerCase();
        if (index < 3) console.log(`Analyzing text: ${text}`);

        const sentimentResult = sentiment.analyze(text);
        const sentimentType = analyzeSentiment(text, sentiment);

        // Check Atomberg
        if (text.includes('atomberg')) {
            atombergMentions++;
            sentimentCounts.atomberg[sentimentType]++;
        }

        // Check Competitors
        let isCompetitor = false;
        COMPETITORS.forEach(comp => {
            if (text.includes(comp.toLowerCase())) {
                competitorStats[comp].mentions++;
                competitorStats[comp].sentimentScore += sentimentResult.score;
                isCompetitor = true;
            }
        });

        if (isCompetitor) {
            competitorMentions++;
            sentimentCounts.competition[sentimentType]++;
        }
    });

    // 3. Calculate Metrics
    const totalMentions = atombergMentions + competitorMentions; // Simple SoV based on mentions in search results
    // Avoid division by zero
    const atombergSoV = totalMentions > 0 ? (atombergMentions / totalMentions) * 100 : 0;

    // Calculate Platform SoV & Engagement
    const googleResults = allResults.filter(r => r.source === 'Google');
    const googleMentions = googleResults.filter(r => (r.title + r.snippet).toLowerCase().includes('atomberg')).length;
    const googleSoV = googleResults.length > 0 ? (googleMentions / googleResults.length) * 100 : 0;

    const youtubeResults = allResults.filter(r => r.source === 'YouTube');
    const youtubeAtomberg = youtubeResults.filter(r => r.title.toLowerCase().includes('atomberg'));
    const youtubeMentions = youtubeAtomberg.length;
    const youtubeSoV = youtubeResults.length > 0 ? (youtubeMentions / youtubeResults.length) * 100 : 0;

    const instaResults = allResults.filter(r => r.source === 'Instagram');
    const instaMentions = instaResults.filter(r => (r.title + r.snippet).toLowerCase().includes('atomberg')).length;
    const instaSoV = instaResults.length > 0 ? (instaMentions / instaResults.length) * 100 : 0;

    const twitterResults = allResults.filter(r => r.source === 'Twitter');
    const twitterMentions = twitterResults.filter(r => (r.title + r.snippet).toLowerCase().includes('atomberg')).length;
    const twitterSoV = twitterResults.length > 0 ? (twitterMentions / twitterResults.length) * 100 : 0;

    // Engagement (Views)
    const atombergViews = youtubeAtomberg.reduce((sum, r) => sum + (r.views || 0), 0);
    const totalViews = youtubeResults.reduce((sum, r) => sum + (r.views || 0), 0);
    const avgAtombergViews = youtubeMentions > 0 ? atombergViews / youtubeMentions : 0;
    const avgCompetitorViews = (youtubeResults.length - youtubeMentions) > 0 ? (totalViews - atombergViews) / (youtubeResults.length - youtubeMentions) : 0;

    // Dynamic Insights Generation
    const keyInsights: InsightData[] = [];
    const recommendations: RecommendationData[] = [];

    // Insight 1: SoV Strength
    if (atombergSoV > 50) {
        keyInsights.push({
            type: 'strength',
            title: 'Dominant Market Presence',
            description: `Atomberg commands ${atombergSoV.toFixed(1)}% Share of Voice across platforms, leading the category.`
        });
    } else if (atombergSoV < 20) {
        keyInsights.push({
            type: 'weakness',
            title: 'Low Brand Visibility',
            description: `Current SoV is ${atombergSoV.toFixed(1)}%, indicating a need for aggressive awareness campaigns.`
        });
        recommendations.push({
            priority: 'high',
            category: 'Brand Awareness',
            action: 'Increase paid search and social spend',
            rationale: 'Low visibility in organic search results',
            impact: 'Boost SoV to >30% in Q3'
        });
    }

    // Insight 2: YouTube Engagement
    if (avgAtombergViews > avgCompetitorViews) {
        keyInsights.push({
            type: 'strength',
            title: 'High Video Engagement',
            description: `Atomberg videos average ${Math.round(avgAtombergViews).toLocaleString()} views, outperforming competitors.`
        });
    } else {
        keyInsights.push({
            type: 'opportunity',
            title: 'YouTube Engagement Gap',
            description: `Competitor videos get higher average views (${Math.round(avgCompetitorViews).toLocaleString()}) than Atomberg.`
        });
        recommendations.push({
            priority: 'medium',
            category: 'Content Strategy',
            action: 'Collaborate with high-reach tech influencers',
            rationale: 'Competitors are leveraging influencer reach better',
            impact: 'Increase average video views by 50%'
        });
    }

    // Insight 3: Sentiment
    const atombergPositive = sentimentCounts.atomberg.positive;
    const totalAtombergSentiment = atombergPositive + sentimentCounts.atomberg.neutral + sentimentCounts.atomberg.negative;
    const positiveRatio = totalAtombergSentiment > 0 ? (atombergPositive / totalAtombergSentiment) * 100 : 0;

    if (positiveRatio > 70) {
        keyInsights.push({
            type: 'strength',
            title: 'Strong Brand Sentiment',
            description: `${positiveRatio.toFixed(1)}% of mentions are positive, reflecting high customer satisfaction.`
        });
    }

    const finalCompetitors = COMPETITORS.map(name => {
        const stats = competitorStats[name];
        const sov = totalMentions > 0 ? (stats.mentions / totalMentions) * 100 : 0;
        const avgSentiment = stats.mentions > 0 ? (stats.sentimentScore / stats.mentions) : 0;
        const normalizedSentiment = Math.max(0, Math.min(1, (avgSentiment + 2) / 4));

        return {
            name,
            mentions: stats.mentions,
            sov: parseFloat(sov.toFixed(1)),
            sentiment: parseFloat(normalizedSentiment.toFixed(2))
        };
    }).sort((a, b) => b.sov - a.sov);

    const output: AnalysisResult = {
        overview: {
            totalResults: allResults.length,
            atombergMentions,
            competitorMentions,
            atombergSoV: parseFloat(atombergSoV.toFixed(1)),
            lastUpdated: new Date().toLocaleString()
        },
        platforms: {
            google: {
                totalResults: googleResults.length,
                atombergMentions: googleMentions,
                sov: parseFloat(googleSoV.toFixed(1))
            },
            youtube: {
                totalResults: youtubeResults.length,
                atombergMentions: youtubeMentions,
                sov: parseFloat(youtubeSoV.toFixed(1)),
                engagement: {
                    atomberg: Math.round(avgAtombergViews),
                    competition: Math.round(avgCompetitorViews)
                }
            },
            instagram: {
                totalResults: instaResults.length,
                atombergMentions: instaMentions,
                sov: parseFloat(instaSoV.toFixed(1))
            },
            twitter: {
                totalResults: twitterResults.length,
                atombergMentions: twitterMentions,
                sov: parseFloat(twitterSoV.toFixed(1))
            }
        },
        sentiment: {
            atomberg: {
                positive: Math.round((sentimentCounts.atomberg.positive / (atombergMentions || 1)) * 100),
                neutral: Math.round((sentimentCounts.atomberg.neutral / (atombergMentions || 1)) * 100),
                negative: Math.round((sentimentCounts.atomberg.negative / (atombergMentions || 1)) * 100)
            },
            competition: {
                positive: Math.round((sentimentCounts.competition.positive / (competitorMentions || 1)) * 100),
                neutral: Math.round((sentimentCounts.competition.neutral / (competitorMentions || 1)) * 100),
                negative: Math.round((sentimentCounts.competition.negative / (competitorMentions || 1)) * 100)
            }
        },
        competitors: finalCompetitors,
        keyInsights,
        recommendations
    };

    // Ensure directory exists
    const dataDir = path.join(process.cwd(), 'src', 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }

    fs.writeFileSync(path.join(dataDir, 'sov_results.json'), JSON.stringify(output, null, 2));
    console.log('Analysis complete. Results saved to src/data/sov_results.json');
}

runAnalysis();
