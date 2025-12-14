/**
 * Experiment Engine - Next Step Recommendations
 * Suggests actionable experiments and next steps for clusters
 */

class ExperimentEngine {
    constructor() {
        // Experiment templates mapped to categories and characteristics
        this.experimentTemplates = {
            'A/B Test': {
                applicableCategories: ['User Experience', 'Growth & Marketing', 'Onboarding', 'Conversion'],
                indicators: ['conversion', 'engagement', 'user', 'test', 'variant', 'optimize'],
                description: 'Run controlled experiment with two variants',
                effort: 'Medium',
                timeline: '2-4 weeks'
            },
            'Prototype': {
                applicableCategories: ['User Experience', 'AI & Machine Learning', 'Mobile', 'Content & Media'],
                indicators: ['design', 'interface', 'feature', 'new', 'concept'],
                description: 'Build interactive prototype or mockup',
                effort: 'Low-Medium',
                timeline: '1-2 weeks'
            },
            'Technical Spike': {
                applicableCategories: ['Performance & Scalability', 'Integration', 'Developer Experience'],
                indicators: ['technical', 'architecture', 'performance', 'integration', 'feasibility'],
                description: 'Time-boxed technical investigation',
                effort: 'Low',
                timeline: '3-5 days'
            },
            'User Interviews': {
                applicableCategories: ['User Experience', 'Onboarding', 'Growth & Marketing'],
                indicators: ['user', 'customer', 'feedback', 'pain point', 'need'],
                description: 'Conduct qualitative user research',
                effort: 'Low',
                timeline: '1-2 weeks'
            },
            'Competitive Analysis': {
                applicableCategories: ['Growth & Marketing', 'User Experience', 'Monetization'],
                indicators: ['competitor', 'market', 'industry', 'benchmark'],
                description: 'Analyze competitor approaches and best practices',
                effort: 'Low',
                timeline: '3-5 days'
            },
            'MVP Feature': {
                applicableCategories: ['All'],
                indicators: ['feature', 'functionality', 'capability', 'implement'],
                description: 'Build minimum viable version of feature',
                effort: 'Medium-High',
                timeline: '4-8 weeks'
            },
            'Automation Workflow': {
                applicableCategories: ['Automation', 'Developer Experience'],
                indicators: ['automate', 'workflow', 'process', 'streamline'],
                description: 'Create automated workflow or process',
                effort: 'Medium',
                timeline: '2-3 weeks'
            },
            'Performance Benchmark': {
                applicableCategories: ['Performance & Scalability'],
                indicators: ['performance', 'speed', 'optimize', 'benchmark'],
                description: 'Measure and analyze performance metrics',
                effort: 'Low',
                timeline: '1 week'
            },
            'Analytics Implementation': {
                applicableCategories: ['Analytics & Data', 'Growth & Marketing'],
                indicators: ['analytics', 'tracking', 'metrics', 'data'],
                description: 'Set up tracking and measurement',
                effort: 'Low-Medium',
                timeline: '1-2 weeks'
            },
            'Pilot Program': {
                applicableCategories: ['Growth & Marketing', 'Monetization', 'Collaboration'],
                indicators: ['pilot', 'beta', 'early access', 'limited release'],
                description: 'Launch limited pilot with select users',
                effort: 'Medium',
                timeline: '4-6 weeks'
            },
            'Design Sprint': {
                applicableCategories: ['User Experience', 'Mobile', 'Content & Media'],
                indicators: ['design', 'ux', 'ui', 'interface', 'experience'],
                description: 'Intensive 5-day design and prototyping sprint',
                effort: 'Medium',
                timeline: '1 week'
            },
            'Security Audit': {
                applicableCategories: ['Security & Privacy'],
                indicators: ['security', 'privacy', 'vulnerability', 'compliance'],
                description: 'Comprehensive security review and testing',
                effort: 'Medium',
                timeline: '2-3 weeks'
            }
        };
    }

    /**
     * Recommend experiments for a cluster
     * @param {Object} cluster - Rated and categorized cluster
     * @returns {Object} Cluster with experiment recommendations
     */
    recommendExperiments(cluster) {
        const recommendations = this.generateRecommendations(cluster);
        
        // Sort by relevance
        const sortedRecommendations = recommendations
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, 3); // Top 3 recommendations

        return {
            ...cluster,
            experiments: sortedRecommendations
        };
    }

    /**
     * Generate experiment recommendations
     */
    generateRecommendations(cluster) {
        const recommendations = [];
        const clusterText = this.getClusterText(cluster);
        const categories = cluster.categories?.map(c => c.name) || [];
        const primaryTheme = cluster.primaryTheme || 'General';

        Object.entries(this.experimentTemplates).forEach(([experimentName, template]) => {
            // Calculate relevance score
            const relevanceScore = this.calculateRelevance(
                cluster,
                clusterText,
                categories,
                template
            );

            if (relevanceScore > 0) {
                const justification = this.generateJustification(
                    experimentName,
                    cluster,
                    template,
                    relevanceScore
                );

                recommendations.push({
                    name: experimentName,
                    description: template.description,
                    effort: template.effort,
                    timeline: template.timeline,
                    relevanceScore: relevanceScore,
                    justification: justification,
                    nextSteps: this.generateNextSteps(experimentName, cluster),
                    hypothesis: this.generateHypothesis(experimentName, cluster),
                    successMetrics: this.generateMetrics(experimentName, template)
                });
            }
        });

        // Add custom recommendations based on cluster characteristics
        const customRecs = this.generateCustomRecommendations(cluster);
        recommendations.push(...customRecs);

        return recommendations;
    }

    /**
     * Calculate relevance score for an experiment
     */
    calculateRelevance(cluster, clusterText, categories, template) {
        let score = 0;

        // Category match
        const categoryMatch = template.applicableCategories.includes('All') ||
            categories.some(cat => template.applicableCategories.includes(cat));
        
        if (categoryMatch) score += 3;

        // Keyword match
        const keywordMatches = template.indicators.filter(indicator =>
            clusterText.includes(indicator)
        ).length;
        score += keywordMatches * 2;

        // Impact/Effort alignment
        const impact = cluster.ratings?.impact?.level || 'Medium';
        const effort = cluster.ratings?.effort?.level || 'Medium';

        // Prefer low-effort experiments for high-impact ideas (quick wins)
        if (impact === 'High' && template.effort.includes('Low')) {
            score += 3;
        }

        // Prefer prototypes/spikes for uncertain ideas
        if (cluster.ratings?.confidence?.score < 6 && 
            (template.description.includes('prototype') || template.description.includes('investigation'))) {
            score += 2;
        }

        return score;
    }

    /**
     * Generate justification for recommendation
     */
    generateJustification(experimentName, cluster, template, relevanceScore) {
        const parts = [];
        const impact = cluster.ratings?.impact?.level || 'Medium';
        const effort = cluster.ratings?.effort?.level || 'Medium';
        const confidence = cluster.ratings?.confidence?.score || 5;

        // Primary reason
        if (experimentName === 'A/B Test') {
            parts.push('Test hypothesis with real users to validate impact');
        } else if (experimentName === 'Prototype') {
            parts.push('Visualize concept before full development');
        } else if (experimentName === 'Technical Spike') {
            parts.push('Investigate technical feasibility and approach');
        } else if (experimentName === 'User Interviews') {
            parts.push('Gather qualitative insights from target users');
        } else if (experimentName === 'MVP Feature') {
            parts.push('Build minimal version to test market fit');
        } else {
            parts.push(template.description);
        }

        // Add context based on ratings
        if (impact === 'High' && effort === 'Low') {
            parts.push('Quick win opportunity with high ROI');
        } else if (impact === 'High' && effort === 'High') {
            parts.push('Significant investment justified by potential impact');
        } else if (confidence < 5) {
            parts.push('Reduce uncertainty before committing resources');
        }

        // Add cluster size context
        if (cluster.ideas.length > 3) {
            parts.push(`${cluster.ideas.length} related ideas indicate strong signal`);
        }

        return parts.join('. ') + '.';
    }

    /**
     * Generate specific next steps
     */
    generateNextSteps(experimentName, cluster) {
        const steps = [];

        switch (experimentName) {
            case 'A/B Test':
                steps.push('Define success metrics and hypothesis');
                steps.push('Design control and variant experiences');
                steps.push('Set sample size and duration');
                steps.push('Implement tracking and run test');
                break;
            case 'Prototype':
                steps.push('Create low-fidelity wireframes');
                steps.push('Build interactive prototype');
                steps.push('Conduct usability testing');
                break;
            case 'Technical Spike':
                steps.push('Define spike goals and timebox (3-5 days)');
                steps.push('Research technical approaches');
                steps.push('Build proof of concept');
                steps.push('Document findings and recommendations');
                break;
            case 'User Interviews':
                steps.push('Recruit 5-8 target users');
                steps.push('Prepare interview guide');
                steps.push('Conduct interviews');
                steps.push('Synthesize insights and patterns');
                break;
            case 'MVP Feature':
                steps.push('Define MVP scope and requirements');
                steps.push('Design and review approach');
                steps.push('Implement core functionality');
                steps.push('Test with beta users');
                break;
            default:
                steps.push('Define experiment scope and goals');
                steps.push('Execute experiment');
                steps.push('Analyze results');
                steps.push('Make go/no-go decision');
        }

        return steps;
    }

    /**
     * Generate custom recommendations based on cluster characteristics
     */
    generateCustomRecommendations(cluster) {
        const custom = [];
        const impact = cluster.ratings?.impact?.level;
        const effort = cluster.ratings?.effort?.level;

        // Quick win recommendation
        if (impact === 'High' && effort === 'Low') {
            custom.push({
                name: 'Fast Track Implementation',
                description: 'Prioritize for immediate development',
                effort: 'Low',
                timeline: '1-2 weeks',
                relevanceScore: 10,
                justification: 'High-impact, low-effort opportunity - ideal for quick wins and immediate value delivery.',
                nextSteps: [
                    'Add to current sprint',
                    'Assign to available developer',
                    'Ship within 2 weeks'
                ]
            });
        }

        // Research recommendation for low confidence
        if (cluster.ratings?.confidence?.score < 5) {
            custom.push({
                name: 'Discovery Research',
                description: 'Conduct research to clarify requirements',
                effort: 'Low',
                timeline: '1 week',
                relevanceScore: 7,
                justification: 'Low confidence score indicates need for more discovery before committing to implementation.',
                nextSteps: [
                    'Review existing data and feedback',
                    'Conduct stakeholder interviews',
                    'Define clear success criteria'
                ]
            });
        }

        return custom;
    }

    /**
     * Get cluster text for analysis
     */
    getClusterText(cluster) {
        return [
            cluster.name,
            cluster.primaryTheme,
            ...cluster.keywords,
            ...cluster.ideas.map(i => i.text)
        ].join(' ').toLowerCase();
    }

    /**
     * Generate experiment summary for all clusters
     */
    generateExperimentSummary(clusters) {
        const summary = {
            totalExperiments: 0,
            byType: {},
            quickWins: [],
            highPriority: [],
            totalEstimatedWeeks: 0
        };

        clusters.forEach(cluster => {
            if (!cluster.experiments) return;

            cluster.experiments.forEach(exp => {
                summary.totalExperiments++;
                summary.byType[exp.name] = (summary.byType[exp.name] || 0) + 1;

                // Track quick wins
                if (exp.name === 'Fast Track Implementation') {
                    summary.quickWins.push({
                        cluster: cluster.name,
                        experiment: exp.name
                    });
                }

                // Track high priority
                if (exp.relevanceScore >= 8) {
                    summary.highPriority.push({
                        cluster: cluster.name,
                        experiment: exp.name,
                        relevance: exp.relevanceScore
                    });
                }
            });
        });

        return summary;
    }
    generateHypothesis(experimentName, cluster) {
        const theme = cluster.primaryTheme.toLowerCase();
        
        switch (experimentName) {
            case 'A/B Test': return `If we implement A/B testing for ${theme}, we will see a measurable increase in user engagement.`;
            case 'Prototype': return `Building a prototype for ${theme} will validate user interest before full development.`;
            case 'Technical Spike': return `Investigating ${theme} feasibility will prevent technical debt and reduce risk.`;
            default: return `Implementing ${experimentName} for ${theme} will improve key performance indicators.`;
        }
    }

    generateMetrics(experimentName, template) {
        // Use template indicators as base for metrics
        return template.indicators.slice(0, 3).map(i => `${i.charAt(0).toUpperCase() + i.slice(1)} Improvement`);
    }

    /**
     * Generate experiment summary for all clusters
     * ... (rest of file)
     */
}
