/**
 * Refinement Engine
 * Analyzes ideas to suggest improvements, merges, or splits
 * Capabilities: Conflict detection, Duplication check, Complexity analysis
 */

class RefinementEngine {
    constructor() {
        // Thresholds
        this.SIMILARITY_THRESHOLD = 0.65; // Jaccard similarity
        this.COMPLEXITY_THRESHOLD = 200; // Char count for potential split
    }

    /**
     * Analyze a list of ideas for refinement opportunities
     */
    analyzeRefinements(ideas) {
        const suggestions = [];

        // Check for merges (Duplicates/Similar)
        const processedIndices = new Set();
        
        for (let i = 0; i < ideas.length; i++) {
            if (processedIndices.has(i)) continue;
            
            for (let j = i + 1; j < ideas.length; j++) {
                if (processedIndices.has(j)) continue;

                const similarity = Utils.jaccardSimilarity(ideas[i].text, ideas[j].text);
                
                if (similarity > this.SIMILARITY_THRESHOLD) {
                    suggestions.push({
                        type: 'merge',
                        title: 'Similar Ideas Detected',
                        description: `Ideas "${Utils.truncate(ideas[i].text, 30)}" and "${Utils.truncate(ideas[j].text, 30)}" are very similar (${Math.round(similarity * 100)}% match).`,
                        ids: [ideas[i].id, ideas[j].id],
                        actionLabel: 'Merge Ideas'
                    });
                    processedIndices.add(j);
                }
            }
        }

        // Check for splits (Complex ideas)
        ideas.forEach(idea => {
            if (idea.text.length > this.COMPLEXITY_THRESHOLD || (idea.text.match(/and then|additionally|also|plus/gi) || []).length > 2) {
                suggestions.push({
                    type: 'split',
                    title: 'Complex Idea Detected',
                    description: `This idea is quite long and complex. Consider splitting it into smaller, more focused items.`,
                    ids: [idea.id],
                    actionLabel: 'Split Idea'
                });
            }
        });

        return suggestions;
    }
}
