# Atomberg Share of Voice (SoV) Analyzer

An AI-powered agentic application that quantifies Atomberg's brand presence across Google, YouTube, Instagram, and Twitter. It scrapes real-time data, calculates Share of Voice (SoV), analyzes sentiment, and provides strategic insights via an interactive dashboard.

## Features
-   **Multi-Platform Scraping**: Google, YouTube, Instagram, Twitter (via DuckDuckGo).
-   **Real-Time Analysis**: Calculates SoV, Sentiment, and Engagement metrics on the fly.
-   **Dynamic Insights**: Automatically generates strategic recommendations based on data.
-   **Interactive Dashboard**: React-based UI to visualize the competitive landscape.

## Prerequisites
-   Node.js (v16 or higher)
-   npm

## Installation
1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```

## Usage

### 1. Run the Analysis Agent
This scrapes the web and generates the data file (`src/data/sov_results.json`).
```bash
npm run analyze
```
*Note: This process takes about 30-60 seconds as it respects rate limits.*

### 2. Start the Dashboard
View the results in your browser.
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) to see the report.

## Deployment / Production Build
To create a production-ready build of the dashboard:

1.  Build the project:
    ```bash
    npm run build
    ```
2.  The output will be in the `dist` folder.
3.  You can serve this folder using any static host (Vercel, Netlify, GitHub Pages) or locally using `serve`:
    ```bash
    npx serve dist
    ```

## Project Structure
-   `scripts/sov-agent.ts`: The AI agent logic (scraping, analysis).
-   `atomberg_sov_analyzer.tsx`: The React dashboard component.
-   `src/data/sov_results.json`: The generated data file.
