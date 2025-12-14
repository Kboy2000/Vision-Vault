/**
 * Dashboard Engine
 * Aggregates statistics, identifies trends, and produces high-level insights for the dashboard
 */

class DashboardEngine {
    constructor() {
        this.stats = {
            totalIdeas: 0,
            totalClusters: 0,
            avgQuality: 0,
            topThemes: [],
            roiSegments: { high: 0, medium: 0, low: 0 }
        };
    }

    generateStats(clusters, allIdeas) {
        if (!clusters || clusters.length === 0) return this.stats;

        // Basic Counts
        this.stats.totalClusters = clusters.length;
        this.stats.totalIdeas = allIdeas.length;

        // Theme Analysis
        const themeCounts = {};
        clusters.forEach(c => {
            themeCounts[c.primaryTheme] = (themeCounts[c.primaryTheme] || 0) + c.size;
        });
        this.stats.topThemes = Object.entries(themeCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([theme, count]) => ({ theme, count }))
            .slice(0, 5);

        // ROI Segmentation (Value Score based)
        let totalValue = 0;
        clusters.forEach(c => {
            const score = c.ratings.value.score;
            totalValue += score;
            if (score >= 8) this.stats.roiSegments.high++;
            else if (score >= 5) this.stats.roiSegments.medium++;
            else this.stats.roiSegments.low++;
        });

        // Average Quality (if available on ideas, otherwise placeholder)
        // This will be populated after QualityEngine runs
        
        return this.stats;
    }

    getTrendAnalysis(clusters) {
        // Simulating trend detection by analyzing "new" keywords vs "established" ones
        // In a real system this would use historical data. 
        // Here we look for high-growth themes (themes with many small, distinct clusters vs one big one)
        
        const insights = [];
        
        // Example Insight: Theme Saturation
        const themeCounts = {};
        clusters.forEach(c => {
            themeCounts[c.primaryTheme] = (themeCounts[c.primaryTheme] || 0) + 1;
        });
        
        const fragmentedThemes = Object.entries(themeCounts).filter(([t, count]) => count > 2);
        if (fragmentedThemes.length > 0) {
            insights.push({
                type: 'trend',
                title: 'Fragmented Features',
                description: `${fragmentedThemes[0][0]} has many disconnected ideas. Consider consolidating.`
            });
        }
        
        // Example Insight: High Value
        const goldMines = clusters.filter(c => c.ratings.value.score > 8 && c.ratings.effort.score < 4);
        if (goldMines.length > 0) {
            insights.push({
                type: 'opportunity',
                title: 'Quick Wins Detected',
                description: `Found ${goldMines.length} high-impact, low-effort opportunities in ${goldMines[0].primaryTheme}.`
            });
        }

        return insights;
    }
}
