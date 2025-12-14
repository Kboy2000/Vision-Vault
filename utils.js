/**
 * Utility Functions for AI Idea Incubator
 * Text processing, normalization, and helper functions
 */

class Utils {
    // Common stop words to filter out
    static STOP_WORDS = new Set([
        'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
        'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the', 'to', 'was', 'will',
        'with', 'we', 'can', 'could', 'should', 'would', 'this', 'these', 'those',
        'have', 'had', 'do', 'does', 'did', 'but', 'or', 'if', 'then', 'than',
        'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
        'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only',
        'own', 'same', 'so', 'than', 'too', 'very', 'just', 'also', 'our', 'their'
    ]);

    /**
     * Normalize and clean text
     */
    static normalizeText(text) {
        if (!text) return '';
        
        return text
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ') // Remove punctuation
            .replace(/\s+/g, ' ')      // Normalize whitespace
            .trim();
    }

    /**
     * Tokenize text into words
     */
    static tokenize(text) {
        const normalized = Utils.normalizeText(text);
        return normalized.split(' ').filter(word => word.length > 0);
    }

    /**
     * Remove stop words from token array
     */
    static removeStopWords(tokens) {
        return tokens.filter(token => !Utils.STOP_WORDS.has(token) && token.length > 2);
    }

    /**
     * Calculate term frequency for a document
     */
    static calculateTermFrequency(tokens) {
        const tf = {};
        const totalTokens = tokens.length;
        
        tokens.forEach(token => {
            tf[token] = (tf[token] || 0) + 1;
        });
        
        // Normalize by document length
        Object.keys(tf).forEach(term => {
            tf[term] = tf[term] / totalTokens;
        });
        
        return tf;
    }

    /**
     * Calculate inverse document frequency
     */
    static calculateIDF(documents) {
        const idf = {};
        const totalDocs = documents.length;
        
        // Count documents containing each term
        const docFrequency = {};
        documents.forEach(doc => {
            const uniqueTerms = new Set(doc);
            uniqueTerms.forEach(term => {
                docFrequency[term] = (docFrequency[term] || 0) + 1;
            });
        });
        
        // Calculate IDF
        Object.keys(docFrequency).forEach(term => {
            idf[term] = Math.log(totalDocs / docFrequency[term]);
        });
        
        return idf;
    }

    /**
     * Calculate TF-IDF vector for a document
     */
    static calculateTFIDF(tokens, idf) {
        const tf = Utils.calculateTermFrequency(tokens);
        const tfidf = {};
        
        Object.keys(tf).forEach(term => {
            tfidf[term] = tf[term] * (idf[term] || 0);
        });
        
        return tfidf;
    }

    /**
     * Calculate cosine similarity between two TF-IDF vectors
     */
    static cosineSimilarity(vec1, vec2) {
        const terms = new Set([...Object.keys(vec1), ...Object.keys(vec2)]);
        
        let dotProduct = 0;
        let mag1 = 0;
        let mag2 = 0;
        
        terms.forEach(term => {
            const v1 = vec1[term] || 0;
            const v2 = vec2[term] || 0;
            
            dotProduct += v1 * v2;
            mag1 += v1 * v1;
            mag2 += v2 * v2;
        });
        
        if (mag1 === 0 || mag2 === 0) return 0;
        
        return dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2));
    }

    /**
     * Extract top keywords from TF-IDF vector
     */
    static extractKeywords(tfidfVector, topN = 5) {
        const sorted = Object.entries(tfidfVector)
            .sort((a, b) => b[1] - a[1])
            .slice(0, topN);
        
        return sorted.map(([term]) => term);
    }

    /**
     * Calculate Jaccard similarity between two sets of words
     */
    static jaccardSimilarity(set1, set2) {
        const s1 = new Set(set1);
        const s2 = new Set(set2);
        
        const intersection = new Set([...s1].filter(x => s2.has(x)));
        const union = new Set([...s1, ...s2]);
        
        return intersection.size / union.size;
    }

    /**
     * Generate unique ID
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Format date for display
     */
    static formatDate(date) {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    /**
     * Truncate text with ellipsis
     */
    static truncate(text, maxLength = 100) {
        if (!text || text.length <= maxLength) return text;
        return text.substr(0, maxLength - 3) + '...';
    }

    /**
     * Capitalize first letter of each word
     */
    static titleCase(str) {
        return str.replace(/\w\S*/g, txt => 
            txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
    }

    /**
     * Escape HTML special characters
     */
    static escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    /**
     * Deep clone object
     */
    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    /**
     * Debounce function
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Calculate average of array
     */
    static average(arr) {
        if (!arr || arr.length === 0) return 0;
        return arr.reduce((sum, val) => sum + val, 0) / arr.length;
    }

    /**
     * Clamp value between min and max
     */
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
}
