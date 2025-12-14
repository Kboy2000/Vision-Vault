/**
 * Quality Engine
 * Evaluates ideas for their quality characteristics using heuristic analysis
 * Metrics: Clarity, Originality, Feasibility, Impact, Confidence
 */

class QualityEngine {
    constructor() {
        this.commonWords = new Set(['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at']);
    }

    /**
     * Evaluates a single idea and returns evaluation metrics
     * @param {Object} idea - The idea object
     * @param {Array} allIdeas - Context of all other ideas for relative scoring
     */
    evaluateIdea(idea, allIdeas = []) {
        const text = idea.text;
        
        return {
            clarity: this.calculateClarity(text),
            originality: this.calculateOriginality(text, allIdeas),
            feasibility: this.calculateFeasibility(text),
            impact: this.calculateImpact(text),
            confidence: this.calculateConfidence(text),
            overall: 0 // Calculated below
        };
    }

    calculateClarity(text) {
        // Heuristic: Length, word variety, and lack of filler words
        const words = Utils.tokenize(text);
        
        if (words.length < 3) return 30; // Too short
        if (words.length > 50) return 60; // Too long usually rambles
        
        // Check for specific concrete words vs abstract/filler
        const concreteIndicators = ['specifically', 'using', 'via', 'through', 'by', 'implement', 'build', 'create'];
        const hasConcreteTerms = concreteIndicators.some(term => text.toLowerCase().includes(term));
        
        let score = 70;
        if (hasConcreteTerms) score += 15;
        if (words.length >= 5 && words.length <= 25) score += 15;
        
        return Math.min(score, 100);
    }

    calculateOriginality(text, allIdeas) {
        if (!allIdeas || allIdeas.length <= 1) return 85; // Default high if no comparison
        
        // Simulating uniqueness by checking Jaccard similarity distance from the average
        let avgSimilarity = 0;
        const otherIdeas = allIdeas.filter(i => i.text !== text);
        
        if (otherIdeas.length === 0) return 85;

        otherIdeas.forEach(other => {
            avgSimilarity += Utils.jaccardSimilarity(text, other.text);
        });
        
        avgSimilarity = avgSimilarity / otherIdeas.length;
        
        // Lower similarity = Higher originality
        // If similarity is 0.5 (very similar), originality should be low (e.g., 20)
        // If similarity is 0.05 (very different), originality should be high (e.g., 90)
        
        let score = 100 - (avgSimilarity * 100 * 2); // Amplify difference
        return Math.max(10, Math.min(score, 100));
    }

    calculateFeasibility(text) {
        const hardWords = ['quantum', 'blockchain', 'neural', 'interface', 'distributed', 'autonomous'];
        const easyWords = ['email', 'form', 'report', 'style', 'color', 'text', 'button'];
        
        const lower = text.toLowerCase();
        let score = 70; // Start assumed feasible
        
        if (hardWords.some(w => lower.includes(w))) score -= 20;
        if (easyWords.some(w => lower.includes(w))) score += 15;
        if (lower.length > 200) score -= 10; // Complexity penalty
        
        return Math.min(score, 100);
    }

    calculateImpact(text) {
        const impactWords = ['revenue', 'growth', 'money', 'save', 'efficient', 'fast', 'user', 'customer', 'conversion'];
        const lower = text.toLowerCase();
        
        let score = 50;
        impactWords.forEach(w => {
            if (lower.includes(w)) score += 10;
        });
        
        return Math.min(score, 100);
    }

    calculateConfidence(text) {
        // Function of clarity and length
        const clarity = this.calculateClarity(text);
        return Math.min(clarity + 10, 100); // Slightly more confident than clear usually
    }
}
