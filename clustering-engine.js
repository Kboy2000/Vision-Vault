/**
 * Clustering Engine - Semantic Idea Clustering
 * Uses TF-IDF and cosine similarity for intelligent grouping
 */

class ClusteringEngine {
    constructor() {
        this.similarityThreshold = 0.3; // Minimum similarity to cluster together
        this.minClusterSize = 1;
    }

    /**
     * Main clustering function
     * @param {Array} ideas - Array of idea objects with {id, text, ...}
     * @returns {Array} Array of clusters
     */
    clusterIdeas(ideas) {
        if (!ideas || ideas.length === 0) return [];
        
        // Preprocess all ideas
        const processedIdeas = ideas.map(idea => ({
            ...idea,
            tokens: this.preprocessIdea(idea.text),
            originalText: idea.text
        }));

        // Calculate TF-IDF vectors
        const { vectors, idf } = this.calculateTFIDFVectors(processedIdeas);

        // Build similarity matrix
        const similarityMatrix = this.buildSimilarityMatrix(vectors);

        // Perform clustering
        const clusters = this.performClustering(processedIdeas, similarityMatrix);

        // Name clusters and extract metadata
        const namedClusters = clusters.map(cluster => 
            this.enrichCluster(cluster, idf)
        );

        return namedClusters;
    }

    /**
     * Preprocess idea text into tokens
     */
    preprocessIdea(text) {
        const tokens = Utils.tokenize(text);
        return Utils.removeStopWords(tokens);
    }

    /**
     * Calculate TF-IDF vectors for all ideas
     */
    calculateTFIDFVectors(processedIdeas) {
        const allTokens = processedIdeas.map(idea => idea.tokens);
        const idf = Utils.calculateIDF(allTokens);
        
        const vectors = processedIdeas.map(idea => 
            Utils.calculateTFIDF(idea.tokens, idf)
        );

        return { vectors, idf };
    }

    /**
     * Build similarity matrix between all ideas
     */
    buildSimilarityMatrix(vectors) {
        const n = vectors.length;
        const matrix = Array(n).fill(null).map(() => Array(n).fill(0));

        for (let i = 0; i < n; i++) {
            for (let j = i + 1; j < n; j++) {
                const similarity = Utils.cosineSimilarity(vectors[i], vectors[j]);
                matrix[i][j] = similarity;
                matrix[j][i] = similarity;
            }
            matrix[i][i] = 1.0; // Self-similarity
        }

        return matrix;
    }

    /**
     * Perform hierarchical clustering
     */
    performClustering(ideas, similarityMatrix) {
        const n = ideas.length;
        const clusters = [];
        const assigned = new Set();

        // Greedy clustering approach
        for (let i = 0; i < n; i++) {
            if (assigned.has(i)) continue;

            const cluster = {
                id: Utils.generateId(),
                ideas: [ideas[i]],
                indices: [i]
            };

            assigned.add(i);

            // Find similar ideas
            for (let j = i + 1; j < n; j++) {
                if (assigned.has(j)) continue;

                // Check similarity with all ideas in current cluster
                const avgSimilarity = this.calculateAverageSimilarity(
                    j, 
                    cluster.indices, 
                    similarityMatrix
                );

                if (avgSimilarity >= this.similarityThreshold) {
                    cluster.ideas.push(ideas[j]);
                    cluster.indices.push(j);
                    assigned.add(j);
                }
            }

            clusters.push(cluster);
        }

        return clusters;
    }

    /**
     * Calculate average similarity between an idea and a cluster
     */
    calculateAverageSimilarity(ideaIndex, clusterIndices, similarityMatrix) {
        if (clusterIndices.length === 0) return 0;

        const similarities = clusterIndices.map(idx => 
            similarityMatrix[ideaIndex][idx]
        );

        return Utils.average(similarities);
    }

    /**
     * Enrich cluster with name and metadata
     */
    enrichCluster(cluster, idf) {
        // Combine all tokens from cluster ideas
        const allTokens = cluster.ideas.flatMap(idea => idea.tokens);
        
        // Calculate TF-IDF for combined cluster
        const clusterTFIDF = Utils.calculateTFIDF(allTokens, idf);
        
        // Extract top keywords
        const keywords = Utils.extractKeywords(clusterTFIDF, 3);
        
        // Generate cluster name
        const name = this.generateClusterName(keywords, cluster.ideas);
        
        // Calculate cluster cohesion (average internal similarity)
        const cohesion = this.calculateClusterCohesion(cluster);

        return {
            id: cluster.id,
            name: name,
            keywords: keywords,
            ideas: cluster.ideas.map(idea => ({
                id: idea.id,
                text: idea.originalText,
                timestamp: idea.timestamp || Date.now()
            })),
            size: cluster.ideas.length,
            cohesion: cohesion,
            createdAt: Date.now()
        };
    }

    /**
     * Generate human-readable cluster name
     */
    generateClusterName(keywords, ideas) {
        if (keywords.length === 0) return 'Miscellaneous Ideas';

        // Create name from top keywords
        const name = keywords
            .slice(0, 3)
            .map(kw => Utils.titleCase(kw))
            .join(' & ');

        // Add context if single idea
        if (ideas.length === 1) {
            return name || 'Single Idea';
        }

        return name || 'General Improvements';
    }

    /**
     * Calculate cluster cohesion score
     */
    calculateClusterCohesion(cluster) {
        if (cluster.ideas.length <= 1) return 1.0;

        // Calculate pairwise similarities
        const similarities = [];
        const tokens = cluster.ideas.map(idea => idea.tokens);
        
        for (let i = 0; i < tokens.length; i++) {
            for (let j = i + 1; j < tokens.length; j++) {
                const sim = Utils.jaccardSimilarity(tokens[i], tokens[j]);
                similarities.push(sim);
            }
        }

        return Utils.average(similarities);
    }

    /**
     * Merge similar clusters
     */
    mergeSimilarClusters(clusters, threshold = 0.5) {
        if (clusters.length <= 1) return clusters;

        const merged = [];
        const used = new Set();

        for (let i = 0; i < clusters.length; i++) {
            if (used.has(i)) continue;

            let currentCluster = Utils.deepClone(clusters[i]);
            used.add(i);

            for (let j = i + 1; j < clusters.length; j++) {
                if (used.has(j)) continue;

                // Check keyword overlap
                const similarity = Utils.jaccardSimilarity(
                    clusters[i].keywords,
                    clusters[j].keywords
                );

                if (similarity >= threshold) {
                    // Merge clusters
                    currentCluster.ideas.push(...clusters[j].ideas);
                    currentCluster.keywords = [
                        ...new Set([...currentCluster.keywords, ...clusters[j].keywords])
                    ].slice(0, 5);
                    currentCluster.size = currentCluster.ideas.length;
                    used.add(j);
                }
            }

            merged.push(currentCluster);
        }

        return merged;
    }

    /**
     * Find duplicate or very similar ideas
     */
    findDuplicates(ideas, threshold = 0.8) {
        const duplicates = [];
        const processedIdeas = ideas.map(idea => ({
            ...idea,
            tokens: this.preprocessIdea(idea.text)
        }));

        for (let i = 0; i < processedIdeas.length; i++) {
            for (let j = i + 1; j < processedIdeas.length; j++) {
                const similarity = Utils.jaccardSimilarity(
                    processedIdeas[i].tokens,
                    processedIdeas[j].tokens
                );

                if (similarity >= threshold) {
                    duplicates.push({
                        idea1: ideas[i],
                        idea2: ideas[j],
                        similarity: similarity
                    });
                }
            }
        }

        return duplicates;
    }
}
