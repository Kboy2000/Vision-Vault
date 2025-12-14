/**
 * Rating Engine - Impact, Effort, Value Assessment
 * Automated scoring and rating system for ideas
 */

class RatingEngine {
    constructor() {
        // Impact indicators (high impact keywords)
        this.impactIndicators = {
            high: ['revenue', 'growth', 'scale', 'user', 'customer', 'conversion', 
                   'retention', 'engagement', 'critical', 'essential', 'major'],
            medium: ['improve', 'enhance', 'optimize', 'better', 'increase', 
                     'reduce', 'streamline', 'useful', 'helpful'],
            low: ['minor', 'small', 'tweak', 'adjust', 'cosmetic', 'nice to have']
        };

        // Effort indicators (complexity keywords)
        this.effortIndicators = {
            high: ['rebuild', 'refactor', 'migrate', 'infrastructure', 'architecture', 
                   'complex', 'integration', 'system', 'platform', 'major'],
            medium: ['implement', 'develop', 'create', 'build', 'add', 'feature', 
                     'modify', 'update'],
            low: ['fix', 'tweak', 'adjust', 'change', 'update', 'simple', 'quick', 
                  'easy', 'minor']
        };
    }

    /**
     * Rate a cluster with impact, effort, value, and confidence
     * @param {Object} cluster - Cluster object
     * @returns {Object} Cluster with ratings
     */
    rateCluster(cluster) {
        const impact = this.calculateImpact(cluster);
        const effort = this.calculateEffort(cluster);
        const value = this.calculateValue(impact, effort, cluster);
        const confidence = this.calculateConfidence(cluster);

        return {
            ...cluster,
            ratings: {
                impact: impact,
                effort: effort,
                value: value,
                confidence: confidence
            }
        };
    }

    /**
     * Calculate impact rating
     */
    calculateImpact(cluster) {
        const text = this.getClusterText(cluster);
        const tokens = Utils.tokenize(text);

        let highScore = 0;
        let mediumScore = 0;
        let lowScore = 0;

        // Count indicator matches
        tokens.forEach(token => {
            if (this.impactIndicators.high.includes(token)) highScore++;
            if (this.impactIndicators.medium.includes(token)) mediumScore++;
            if (this.impactIndicators.low.includes(token)) lowScore++;
        });

        // Additional heuristics
        const hasMetrics = /\d+%|\d+ users|\d+ customers/i.test(text);
        const hasRevenue = /revenue|profit|money|sales/i.test(text);
        const hasUserFocus = /user|customer|client/i.test(text);

        if (hasMetrics) highScore += 2;
        if (hasRevenue) highScore += 2;
        if (hasUserFocus) mediumScore += 1;

        // Cluster size factor (more ideas = potentially higher impact)
        const sizeFactor = Math.min(cluster.ideas.length / 5, 1.5);

        // Determine level
        const totalScore = (highScore * 3 + mediumScore * 2 + lowScore) * sizeFactor;

        let level, score, explanation;

        if (totalScore >= 6 || highScore >= 2) {
            level = 'High';
            score = Utils.clamp(7 + highScore, 7, 10);
            explanation = this.generateImpactExplanation('high', cluster, {
                hasMetrics, hasRevenue, hasUserFocus, highScore
            });
        } else if (totalScore >= 3 || mediumScore >= 2) {
            level = 'Medium';
            score = Utils.clamp(4 + mediumScore, 4, 6);
            explanation = this.generateImpactExplanation('medium', cluster, {
                hasMetrics, hasUserFocus, mediumScore
            });
        } else {
            level = 'Low';
            score = Utils.clamp(2 + lowScore, 1, 3);
            explanation = this.generateImpactExplanation('low', cluster, {
                lowScore
            });
        }

        return { level, score, explanation };
    }

    /**
     * Calculate effort rating
     */
    calculateEffort(cluster) {
        const text = this.getClusterText(cluster);
        const tokens = Utils.tokenize(text);

        let highScore = 0;
        let mediumScore = 0;
        let lowScore = 0;

        tokens.forEach(token => {
            if (this.effortIndicators.high.includes(token)) highScore++;
            if (this.effortIndicators.medium.includes(token)) mediumScore++;
            if (this.effortIndicators.low.includes(token)) lowScore++;
        });

        // Additional heuristics
        const hasIntegration = /integration|api|third party/i.test(text);
        const hasInfrastructure = /infrastructure|architecture|system/i.test(text);
        const isSimpleFix = /fix|bug|typo|simple/i.test(text);

        if (hasIntegration) highScore += 1;
        if (hasInfrastructure) highScore += 2;
        if (isSimpleFix) lowScore += 2;

        // Cluster size factor (more ideas might mean more work)
        const sizeFactor = Math.min(cluster.ideas.length / 3, 1.3);

        const totalScore = (highScore * 3 + mediumScore * 2 + lowScore) * sizeFactor;

        let level, score, explanation;

        if (totalScore >= 6 || highScore >= 2) {
            level = 'High';
            score = Utils.clamp(7 + highScore, 7, 10);
            explanation = this.generateEffortExplanation('high', cluster, {
                hasIntegration, hasInfrastructure, highScore
            });
        } else if (totalScore >= 3 || mediumScore >= 2) {
            level = 'Medium';
            score = Utils.clamp(4 + mediumScore, 4, 6);
            explanation = this.generateEffortExplanation('medium', cluster, {
                mediumScore
            });
        } else {
            level = 'Low';
            score = Utils.clamp(2 + lowScore, 1, 3);
            explanation = this.generateEffortExplanation('low', cluster, {
                isSimpleFix, lowScore
            });
        }

        return { level, score, explanation };
    }

    /**
     * Calculate value rating (impact/effort ratio)
     */
    calculateValue(impact, effort, cluster) {
        // Value = Impact / Effort (with adjustments)
        const impactScore = impact.score;
        const effortScore = effort.score;

        // Inverse effort (lower effort = higher value)
        const effortInverse = 11 - effortScore;

        // Calculate value score
        const rawValue = (impactScore + effortInverse) / 2;
        const score = Math.round(Utils.clamp(rawValue, 1, 10));

        let explanation = '';
        if (score >= 8) {
            explanation = 'High value opportunity: significant impact with manageable effort';
        } else if (score >= 5) {
            explanation = 'Moderate value: balanced impact and effort trade-off';
        } else {
            explanation = 'Lower value: effort may outweigh immediate impact';
        }

        // Add quick wins note
        if (impact.level === 'High' && effort.level === 'Low') {
            explanation += ' - Quick win opportunity!';
        }

        return { score, explanation };
    }

    /**
     * Calculate confidence rating
     */
    calculateConfidence(cluster) {
        let score = 5; // Base confidence

        // Factors that increase confidence
        if (cluster.ideas.length >= 3) score += 2; // Multiple similar ideas
        if (cluster.cohesion >= 0.5) score += 1; // High cohesion
        if (cluster.themeConfidence >= 0.6) score += 1; // Clear theme

        // Factors that decrease confidence
        if (cluster.ideas.length === 1) score -= 2; // Single idea
        if (cluster.cohesion < 0.3) score -= 1; // Low cohesion
        
        // Check idea clarity
        const avgIdeaLength = Utils.average(cluster.ideas.map(i => i.text.split(' ').length));
        if (avgIdeaLength < 5) score -= 1; // Very short ideas
        if (avgIdeaLength > 20) score += 1; // Detailed ideas

        score = Utils.clamp(score, 1, 10);

        let explanation = '';
        if (score >= 8) {
            explanation = 'High confidence: well-defined cluster with clear patterns';
        } else if (score >= 5) {
            explanation = 'Moderate confidence: reasonable clarity but some uncertainty';
        } else {
            explanation = 'Lower confidence: limited data or unclear patterns';
        }

        return { score, explanation };
    }

    /**
     * Generate impact explanation
     */
    generateImpactExplanation(level, cluster, factors) {
        const parts = [];

        if (level === 'high') {
            parts.push('Significant potential impact');
            if (factors.hasRevenue) parts.push('affects revenue');
            if (factors.hasUserFocus) parts.push('improves user experience');
            if (factors.hasMetrics) parts.push('quantifiable benefits');
        } else if (level === 'medium') {
            parts.push('Moderate impact potential');
            if (factors.hasUserFocus) parts.push('enhances user experience');
        } else {
            parts.push('Limited immediate impact');
            parts.push('incremental improvement');
        }

        if (cluster.ideas.length > 3) {
            parts.push(`${cluster.ideas.length} related ideas suggest importance`);
        }

        return parts.join(', ');
    }

    /**
     * Generate effort explanation
     */
    generateEffortExplanation(level, cluster, factors) {
        const parts = [];

        if (level === 'high') {
            parts.push('Substantial development effort required');
            if (factors.hasInfrastructure) parts.push('infrastructure changes needed');
            if (factors.hasIntegration) parts.push('complex integrations involved');
        } else if (level === 'medium') {
            parts.push('Moderate development effort');
            parts.push('standard implementation complexity');
        } else {
            parts.push('Low effort required');
            if (factors.isSimpleFix) parts.push('quick fix or simple change');
        }

        return parts.join(', ');
    }

    /**
     * Get combined cluster text
     */
    getClusterText(cluster) {
        return [
            cluster.name,
            ...cluster.keywords,
            ...cluster.ideas.map(i => i.text)
        ].join(' ').toLowerCase();
    }

    /**
     * Prioritize clusters by value
     */
    prioritizeClusters(clusters) {
        return clusters
            .map(c => ({
                ...c,
                priority: this.calculatePriority(c)
            }))
            .sort((a, b) => b.priority - a.priority);
    }

    /**
     * Calculate overall priority score
     */
    calculatePriority(cluster) {
        const impact = cluster.ratings?.impact?.score || 5;
        const effort = cluster.ratings?.effort?.score || 5;
        const value = cluster.ratings?.value?.score || 5;
        const confidence = cluster.ratings?.confidence?.score || 5;

        // Weighted priority: value is most important
        return (value * 0.4) + (impact * 0.3) + (confidence * 0.2) + ((11 - effort) * 0.1);
    }
}
