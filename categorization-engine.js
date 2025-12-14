/**
 * Categorization Engine - Theme and Category Assignment
 * Assigns categories and themes to idea clusters
 */

class CategorizationEngine {
    constructor() {
        // Pre-defined category taxonomy with keywords
        this.categories = {
            'User Experience': {
                keywords: ['user', 'ux', 'ui', 'interface', 'design', 'experience', 'usability', 
                          'navigation', 'flow', 'journey', 'interaction', 'accessibility'],
                description: 'Improvements to user interface and experience'
            },
            'Automation': {
                keywords: ['automate', 'automation', 'automatic', 'workflow', 'process', 
                          'streamline', 'efficiency', 'batch', 'scheduled', 'trigger'],
                description: 'Workflow automation and process optimization'
            },
            'Growth & Marketing': {
                keywords: ['growth', 'marketing', 'acquisition', 'conversion', 'funnel', 
                          'revenue', 'sales', 'customer', 'retention', 'engagement', 'viral'],
                description: 'User acquisition, retention, and revenue growth'
            },
            'AI & Machine Learning': {
                keywords: ['ai', 'ml', 'machine learning', 'artificial intelligence', 'neural', 
                          'model', 'prediction', 'recommendation', 'nlp', 'computer vision', 'smart'],
                description: 'AI-powered features and intelligent systems'
            },
            'Performance & Scalability': {
                keywords: ['performance', 'speed', 'fast', 'optimize', 'scale', 'scalability', 
                          'load', 'cache', 'latency', 'throughput', 'efficiency'],
                description: 'System performance and scalability improvements'
            },
            'Analytics & Data': {
                keywords: ['analytics', 'data', 'metrics', 'tracking', 'insights', 'dashboard', 
                          'reporting', 'visualization', 'kpi', 'measurement'],
                description: 'Data analytics and business intelligence'
            },
            'Onboarding': {
                keywords: ['onboarding', 'onboard', 'tutorial', 'getting started', 'first time', 
                          'welcome', 'setup', 'introduction', 'guide'],
                description: 'User onboarding and initial experience'
            },
            'Integration': {
                keywords: ['integration', 'integrate', 'api', 'third party', 'connect', 
                          'sync', 'import', 'export', 'webhook', 'plugin'],
                description: 'Third-party integrations and APIs'
            },
            'Security & Privacy': {
                keywords: ['security', 'privacy', 'authentication', 'authorization', 'encryption', 
                          'secure', 'protect', 'compliance', 'gdpr', 'permission'],
                description: 'Security, privacy, and compliance features'
            },
            'Mobile': {
                keywords: ['mobile', 'ios', 'android', 'app', 'responsive', 'touch', 
                          'smartphone', 'tablet', 'native'],
                description: 'Mobile-specific features and optimizations'
            },
            'Collaboration': {
                keywords: ['collaboration', 'team', 'share', 'collaborate', 'workspace', 
                          'comment', 'feedback', 'notification', 'real-time'],
                description: 'Team collaboration and communication'
            },
            'Content & Media': {
                keywords: ['content', 'media', 'video', 'image', 'audio', 'upload', 
                          'gallery', 'library', 'asset', 'file'],
                description: 'Content management and media handling'
            },
            'Monetization': {
                keywords: ['monetization', 'pricing', 'subscription', 'payment', 'billing', 
                          'revenue', 'premium', 'tier', 'plan'],
                description: 'Revenue and monetization strategies'
            },
            'Developer Experience': {
                keywords: ['developer', 'dev', 'api', 'sdk', 'documentation', 'testing', 
                          'debugging', 'tooling', 'cli', 'framework'],
                description: 'Developer tools and experience'
            },
            'Experimentation': {
                keywords: ['experiment', 'test', 'ab test', 'trial', 'pilot', 'prototype', 
                          'mvp', 'proof of concept', 'beta'],
                description: 'Experimental features and testing'
            }
        };
    }

    /**
     * Assign categories to a cluster
     * @param {Object} cluster - Cluster object with ideas and keywords
     * @returns {Object} Cluster with assigned categories
     */
    categorizeCluster(cluster) {
        const scores = this.calculateCategoryScores(cluster);
        
        // Get top categories (allow multi-label)
        const topCategories = this.getTopCategories(scores, 3);
        
        // Determine primary theme
        const primaryTheme = topCategories[0] || {
            name: 'General Improvements',
            confidence: 0.5
        };

        return {
            ...cluster,
            categories: topCategories,
            primaryTheme: primaryTheme.name,
            themeConfidence: primaryTheme.confidence
        };
    }

    /**
     * Calculate category scores for a cluster
     */
    calculateCategoryScores(cluster) {
        const scores = {};
        
        // Combine cluster keywords and idea text
        const clusterText = [
            ...cluster.keywords,
            ...cluster.ideas.map(idea => idea.text)
        ].join(' ').toLowerCase();

        const clusterTokens = Utils.tokenize(clusterText);

        // Score each category
        Object.entries(this.categories).forEach(([categoryName, categoryData]) => {
            let score = 0;
            let matches = 0;

            categoryData.keywords.forEach(keyword => {
                const keywordTokens = keyword.split(' ');
                
                // Check if keyword appears in cluster
                if (keywordTokens.length === 1) {
                    // Single word keyword
                    if (clusterTokens.includes(keyword)) {
                        score += 1;
                        matches++;
                    }
                } else {
                    // Multi-word keyword
                    if (clusterText.includes(keyword)) {
                        score += 2; // Higher weight for phrase matches
                        matches++;
                    }
                }
            });

            // Normalize score by number of ideas in cluster
            const normalizedScore = score / Math.sqrt(cluster.ideas.length);
            
            scores[categoryName] = {
                score: normalizedScore,
                matches: matches,
                confidence: Math.min(normalizedScore / 5, 1.0) // Cap at 1.0
            };
        });

        return scores;
    }

    /**
     * Get top N categories by score
     */
    getTopCategories(scores, topN = 3) {
        const sorted = Object.entries(scores)
            .filter(([_, data]) => data.score > 0)
            .sort((a, b) => b[1].score - a[1].score)
            .slice(0, topN);

        return sorted.map(([name, data]) => ({
            name: name,
            confidence: data.confidence,
            matches: data.matches
        }));
    }

    /**
     * Detect emerging themes across all clusters
     */
    detectEmergingThemes(clusters) {
        const themeCounts = {};
        const themeIdeas = {};

        clusters.forEach(cluster => {
            const theme = cluster.primaryTheme || 'General';
            themeCounts[theme] = (themeCounts[theme] || 0) + cluster.ideas.length;
            
            if (!themeIdeas[theme]) {
                themeIdeas[theme] = [];
            }
            themeIdeas[theme].push(...cluster.ideas);
        });

        // Sort themes by frequency
        const sortedThemes = Object.entries(themeCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([theme, count]) => ({
                theme: theme,
                ideaCount: count,
                clusterCount: clusters.filter(c => c.primaryTheme === theme).length,
                percentage: (count / clusters.reduce((sum, c) => sum + c.ideas.length, 0) * 100).toFixed(1)
            }));

        return sortedThemes;
    }

    /**
     * Suggest new categories based on uncategorized ideas
     */
    suggestNewCategories(clusters) {
        const suggestions = [];
        
        // Find clusters with low category confidence
        const lowConfidenceClusters = clusters.filter(c => 
            !c.themeConfidence || c.themeConfidence < 0.3
        );

        if (lowConfidenceClusters.length > 0) {
            // Extract common keywords from these clusters
            const allKeywords = lowConfidenceClusters
                .flatMap(c => c.keywords)
                .filter(kw => kw.length > 3);

            const keywordFreq = {};
            allKeywords.forEach(kw => {
                keywordFreq[kw] = (keywordFreq[kw] || 0) + 1;
            });

            const topKeywords = Object.entries(keywordFreq)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([kw]) => kw);

            if (topKeywords.length > 0) {
                suggestions.push({
                    suggestedCategory: Utils.titleCase(topKeywords.slice(0, 2).join(' & ')),
                    keywords: topKeywords,
                    affectedClusters: lowConfidenceClusters.length,
                    reason: 'Multiple ideas with similar themes not matching existing categories'
                });
            }
        }

        return suggestions;
    }

    /**
     * Get category description
     */
    getCategoryDescription(categoryName) {
        return this.categories[categoryName]?.description || 'General category';
    }

    /**
     * Get all available categories
     */
    getAllCategories() {
        return Object.keys(this.categories);
    }

    /**
     * Add custom category
     */
    addCustomCategory(name, keywords, description) {
        this.categories[name] = {
            keywords: keywords,
            description: description,
            custom: true
        };
    }
}
