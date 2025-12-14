/**
 * Main Application Controller
 * Orchestrates all engines and manages UI interactions
 */

class IdeaIncubatorApp {
    constructor() {
        // Initialize engines
        this.clusteringEngine = new ClusteringEngine();
        this.categorizationEngine = new CategorizationEngine();
        this.ratingEngine = new RatingEngine();
        this.experimentEngine = new ExperimentEngine();
        
        // Application state
        this.ideas = [];
        this.clusters = [];
        this.processedData = null;
        
        // Initialize UI
        this.initializeUI();
        this.loadFromStorage();
    }

    /**
     * Initialize UI and event listeners
     */
    initializeUI() {
        // Input elements
        this.ideaInput = document.getElementById('ideaInput');
        this.addIdeasBtn = document.getElementById('addIdeasBtn');
        this.processIdeasBtn = document.getElementById('processIdeasBtn');
        this.loadSampleBtn = document.getElementById('loadSampleBtn');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        this.exportBtn = document.getElementById('exportBtn');
        
        // Sections
        this.inputSection = document.getElementById('inputSection');
        this.pipelineSection = document.getElementById('pipelineSection');
        this.snapshotSection = document.getElementById('snapshotSection');
        this.currentIdeasContainer = document.getElementById('currentIdeasContainer');
        
        // Lists and grids
        this.currentIdeasList = document.getElementById('currentIdeasList');
        this.clustersGrid = document.getElementById('clustersGrid');
        this.pipelineStats = document.getElementById('pipelineStats');
        this.snapshotContent = document.getElementById('snapshotContent');
        
        // Controls
        this.sortBy = document.getElementById('sortBy');
        this.filterCategory = document.getElementById('filterCategory');
        
        // Modal
        this.exportModal = document.getElementById('exportModal');
        this.exportModalClose = document.getElementById('exportModalClose');
        this.exportModalOverlay = document.getElementById('exportModalOverlay');
        
        // Loading
        this.loadingOverlay = document.getElementById('loadingOverlay');
        
        // Event listeners
        this.addIdeasBtn.addEventListener('click', () => this.addIdeas());
        this.processIdeasBtn.addEventListener('click', () => this.processIdeas());
        this.loadSampleBtn.addEventListener('click', () => this.loadSampleIdeas());
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
        this.exportBtn.addEventListener('click', () => this.showExportModal());
        this.exportModalClose.addEventListener('click', () => this.hideExportModal());
        this.exportModalOverlay.addEventListener('click', () => this.hideExportModal());
        
        this.sortBy.addEventListener('change', () => this.renderClusters());
        this.filterCategory.addEventListener('change', () => this.renderClusters());
        
        // Input counter
        this.ideaInput.addEventListener('input', () => this.updateInputStats());
        
        // Export format buttons
        document.querySelectorAll('.export-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                this.exportData(format);
                this.hideExportModal();
            });
        });
        
        // Update UI state
        this.updateUIState();
    }

    /**
     * Add ideas from input
     */
    addIdeas() {
        const text = this.ideaInput.value.trim();
        if (!text) {
            this.showToast('Please enter some ideas', 'error');
            return;
        }
        
        // Split by newlines and filter empty lines
        const newIdeas = text
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0 && !line.startsWith('•'))
            .map(line => line.replace(/^[•\-\*]\s*/, '')) // Remove bullet points
            .filter(line => line.length > 5); // Minimum length
        
        if (newIdeas.length === 0) {
            this.showToast('No valid ideas found', 'error');
            return;
        }
        
        // Add to ideas array
        newIdeas.forEach(text => {
            this.ideas.push({
                id: generateId(),
                text: text,
                timestamp: Date.now()
            });
        });
        
        // Clear input
        this.ideaInput.value = '';
        
        // Update UI
        this.renderCurrentIdeas();
        this.updateUIState();
        this.saveToStorage();
        
        this.showToast(`Added ${newIdeas.length} idea${newIdeas.length > 1 ? 's' : ''}`, 'success');
    }

    /**
     * Process ideas through all engines
     */
    async processIdeas() {
        if (this.ideas.length === 0) {
            this.showToast('Please add some ideas first', 'error');
            return;
        }
        
        this.showLoading();
        
        // Simulate processing time for better UX
        await new Promise(resolve => setTimeout(resolve, 800));
        
        try {
            // Step 1: Cluster ideas
            let clusters = this.clusteringEngine.clusterIdeas(this.ideas);
            
            // Step 2: Categorize clusters
            clusters = clusters.map(cluster => 
                this.categorizationEngine.categorizeCluster(cluster)
            );
            
            // Step 3: Rate clusters
            clusters = clusters.map(cluster => 
                this.ratingEngine.rateCluster(cluster)
            );
            
            // Step 4: Recommend experiments
            clusters = clusters.map(cluster => 
                this.experimentEngine.recommendExperiments(cluster)
            );
            
            // Store processed data
            this.clusters = clusters;
            this.processedData = {
                clusters: clusters,
                totalIdeas: this.ideas.length,
                processedAt: Date.now(),
                themes: this.categorizationEngine.detectEmergingThemes(clusters)
            };
            
            // Populate category filter
            this.populateCategoryFilter();
            
            // Render results
            this.renderPipelineStats();
            this.renderClusters();
            this.renderSnapshot();
            
            // Show pipeline section
            this.pipelineSection.style.display = 'block';
            this.snapshotSection.style.display = 'block';
            
            // Scroll to pipeline
            this.pipelineSection.scrollIntoView({ behavior: 'smooth' });
            
            this.saveToStorage();
            this.showToast('Ideas processed successfully!', 'success');
            
        } catch (error) {
            console.error('Processing error:', error);
            this.showToast('Error processing ideas', 'error');
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Render current ideas list
     */
    renderCurrentIdeas() {
        if (this.ideas.length === 0) {
            this.currentIdeasContainer.style.display = 'none';
            return;
        }
        
        this.currentIdeasContainer.style.display = 'block';
        document.getElementById('totalIdeasCount').textContent = this.ideas.length;
        
        this.currentIdeasList.innerHTML = this.ideas.map(idea => `
            <div class="idea-item" data-id="${idea.id}">
                <div class="idea-text">${this.escapeHtml(idea.text)}</div>
                <button class="idea-remove" onclick="app.removeIdea('${idea.id}')">×</button>
            </div>
        `).join('');
    }

    /**
     * Remove an idea
     */
    removeIdea(id) {
        this.ideas = this.ideas.filter(idea => idea.id !== id);
        this.renderCurrentIdeas();
        this.updateUIState();
        this.saveToStorage();
    }

    /**
     * Render pipeline statistics
     */
    renderPipelineStats() {
        const highPriority = this.clusters.filter(c => 
            c.ratings?.value?.score >= 8
        ).length;
        
        const quickWins = this.clusters.filter(c => 
            c.ratings?.impact?.level === 'High' && c.ratings?.effort?.level === 'Low'
        ).length;
        
        this.pipelineStats.innerHTML = `
            <div class="stat-card">
                <div class="stat-label">Total Ideas</div>
                <div class="stat-value">${this.processedData.totalIdeas}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Clusters</div>
                <div class="stat-value">${this.clusters.length}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">High Priority</div>
                <div class="stat-value">${highPriority}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Quick Wins</div>
                <div class="stat-value">${quickWins}</div>
            </div>
        `;
    }

    /**
     * Render clusters grid
     */
    renderClusters() {
        let displayClusters = [...this.clusters];
        
        // Filter by category
        const categoryFilter = this.filterCategory.value;
        if (categoryFilter !== 'all') {
            displayClusters = displayClusters.filter(c => 
                c.primaryTheme === categoryFilter
            );
        }
        
        // Sort clusters
        const sortBy = this.sortBy.value;
        displayClusters = this.sortClusters(displayClusters, sortBy);
        
        this.clustersGrid.innerHTML = displayClusters.map(cluster => 
            this.renderClusterCard(cluster)
        ).join('');
    }

    /**
     * Sort clusters
     */
    sortClusters(clusters, sortBy) {
        switch (sortBy) {
            case 'priority':
                return this.ratingEngine.prioritizeClusters(clusters);
            case 'value':
                return clusters.sort((a, b) => 
                    (b.ratings?.value?.score || 0) - (a.ratings?.value?.score || 0)
                );
            case 'impact':
                return clusters.sort((a, b) => 
                    (b.ratings?.impact?.score || 0) - (a.ratings?.impact?.score || 0)
                );
            case 'size':
                return clusters.sort((a, b) => b.size - a.size);
            default:
                return clusters;
        }
    }

    /**
     * Render individual cluster card
     */
    renderClusterCard(cluster) {
        const impact = cluster.ratings?.impact || {};
        const effort = cluster.ratings?.effort || {};
        const value = cluster.ratings?.value || {};
        const confidence = cluster.ratings?.confidence || {};
        
        const impactBadge = this.getImpactBadgeClass(impact.level);
        const effortBadge = this.getEffortBadgeClass(effort.level);
        
        return `
            <div class="cluster-card">
                <div class="cluster-header">
                    <h3 class="cluster-title">${this.escapeHtml(cluster.name)}</h3>
                    <div class="cluster-meta">
                        <span class="badge badge-primary">${cluster.primaryTheme || 'General'}</span>
                        <span class="badge ${impactBadge}">${impact.level || 'Medium'} Impact</span>
                        <span class="badge ${effortBadge}">${effort.level || 'Medium'} Effort</span>
                    </div>
                </div>
                
                <div class="cluster-ideas">
                    <div class="cluster-ideas-title">Ideas in this cluster (${cluster.size}):</div>
                    <div class="cluster-ideas-list">
                        ${cluster.ideas.slice(0, 3).map(idea => `
                            <div class="cluster-idea">${this.escapeHtml(truncate(idea.text, 120))}</div>
                        `).join('')}
                        ${cluster.ideas.length > 3 ? `
                            <div class="cluster-idea" style="opacity: 0.6;">
                                +${cluster.ideas.length - 3} more ideas...
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="cluster-ratings">
                    <div class="rating-item">
                        <div class="rating-label">Impact</div>
                        <div class="rating-value">${impact.score || 5}/10</div>
                        <div class="rating-explanation">${impact.explanation || ''}</div>
                    </div>
                    <div class="rating-item">
                        <div class="rating-label">Effort</div>
                        <div class="rating-value">${effort.score || 5}/10</div>
                        <div class="rating-explanation">${effort.explanation || ''}</div>
                    </div>
                    <div class="rating-item">
                        <div class="rating-label">Value</div>
                        <div class="rating-value">${value.score || 5}/10</div>
                        <div class="rating-explanation">${value.explanation || ''}</div>
                    </div>
                    <div class="rating-item">
                        <div class="rating-label">Confidence</div>
                        <div class="rating-value">${confidence.score || 5}/10</div>
                        <div class="rating-explanation">${confidence.explanation || ''}</div>
                    </div>
                </div>
                
                ${cluster.experiments && cluster.experiments.length > 0 ? `
                    <div class="cluster-experiments">
                        <div class="cluster-ideas-title">Recommended Next Steps:</div>
                        ${cluster.experiments.slice(0, 2).map(exp => `
                            <div class="experiment-card">
                                <div class="experiment-header">
                                    <div class="experiment-name">${exp.name}</div>
                                    <div class="experiment-timeline">${exp.timeline}</div>
                                </div>
                                <div class="experiment-description">${exp.description}</div>
                                <div class="experiment-justification">${exp.justification}</div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    /**
     * Render innovation snapshot
     */
    renderSnapshot() {
        const themes = this.processedData.themes;
        const quickWins = this.clusters.filter(c => 
            c.ratings?.impact?.level === 'High' && c.ratings?.effort?.level === 'Low'
        );
        
        this.snapshotContent.innerHTML = `
            <div class="snapshot-grid">
                <div class="stat-card">
                    <div class="stat-label">📊 Total Ideas Submitted</div>
                    <div class="stat-value">${this.processedData.totalIdeas}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">🎯 Total Clusters</div>
                    <div class="stat-value">${this.clusters.length}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">⚡ Quick Win Opportunities</div>
                    <div class="stat-value">${quickWins.length}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">🔥 Emerging Themes</div>
                    <div class="stat-value">${themes.length}</div>
                </div>
            </div>
            
            <div style="margin-top: 2rem;">
                <h3 style="margin-bottom: 1rem; color: var(--text-primary);">Top Themes by Frequency</h3>
                ${themes.slice(0, 5).map((theme, idx) => `
                    <div style="margin-bottom: 1rem; padding: 1rem; background: var(--bg-tertiary); border-radius: var(--radius-md);">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <strong style="color: var(--primary-light);">${idx + 1}. ${theme.theme}</strong>
                                <span style="color: var(--text-secondary); margin-left: 1rem;">
                                    ${theme.ideaCount} ideas across ${theme.clusterCount} clusters
                                </span>
                            </div>
                            <div style="color: var(--text-tertiary);">${theme.percentage}%</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            ${quickWins.length > 0 ? `
                <div style="margin-top: 2rem;">
                    <h3 style="margin-bottom: 1rem; color: var(--text-primary);">⚡ Recommended Quick Wins</h3>
                    ${quickWins.slice(0, 3).map(cluster => `
                        <div style="margin-bottom: 1rem; padding: 1rem; background: var(--bg-tertiary); border-radius: var(--radius-md); border-left: 3px solid var(--success);">
                            <strong style="color: var(--text-primary);">${cluster.name}</strong>
                            <div style="color: var(--text-secondary); margin-top: 0.5rem; font-size: 0.875rem;">
                                High impact, low effort - ${cluster.size} related ideas
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        `;
    }

    /**
     * Populate category filter dropdown
     */
    populateCategoryFilter() {
        const categories = [...new Set(this.clusters.map(c => c.primaryTheme))].sort();
        
        this.filterCategory.innerHTML = `
            <option value="all">All Categories</option>
            ${categories.map(cat => `
                <option value="${cat}">${cat}</option>
            `).join('')}
        `;
    }

    /**
     * Load sample ideas
     */
    loadSampleIdeas() {
        const samples = [
            "Add dark mode to improve user experience during night time usage",
            "Automate weekly report generation to save team time",
            "Integrate with Slack for real-time team notifications",
            "Implement AI-powered search with natural language understanding",
            "Create mobile app for iOS and Android platforms",
            "Add A/B testing framework for running experiments",
            "Improve page load speed by optimizing images and assets",
            "Build analytics dashboard for tracking key performance indicators",
            "Add user onboarding tutorial for new users",
            "Implement two-factor authentication for better security",
            "Create API for third-party integrations",
            "Add collaborative editing features for team workspaces",
            "Optimize database queries to reduce server load",
            "Implement real-time collaboration with WebSockets",
            "Add export functionality for reports in PDF format",
            "Create recommendation engine using machine learning",
            "Improve search relevance with better ranking algorithm",
            "Add social sharing features for viral growth",
            "Implement progressive web app for offline support",
            "Create admin dashboard for user management"
        ];
        
        this.ideaInput.value = samples.join('\n');
        this.updateInputStats();
        this.showToast('Sample ideas loaded', 'info');
    }

    /**
     * Clear all data
     */
    clearAll() {
        if (!confirm('Are you sure you want to clear all ideas and clusters?')) {
            return;
        }
        
        this.ideas = [];
        this.clusters = [];
        this.processedData = null;
        
        this.ideaInput.value = '';
        this.currentIdeasContainer.style.display = 'none';
        this.pipelineSection.style.display = 'none';
        this.snapshotSection.style.display = 'none';
        
        this.updateUIState();
        this.saveToStorage();
        this.showToast('All data cleared', 'info');
    }

    /**
     * Export data in various formats
     */
    exportData(format) {
        if (!this.processedData) {
            this.showToast('No data to export', 'error');
            return;
        }
        
        let content, filename, mimeType;
        
        switch (format) {
            case 'json':
                content = JSON.stringify(this.processedData, null, 2);
                filename = 'innovation-pipeline.json';
                mimeType = 'application/json';
                break;
            case 'markdown':
                content = this.generateMarkdownExport();
                filename = 'innovation-pipeline.md';
                mimeType = 'text/markdown';
                break;
            case 'csv':
                content = this.generateCSVExport();
                filename = 'innovation-pipeline.csv';
                mimeType = 'text/csv';
                break;
        }
        
        this.downloadFile(content, filename, mimeType);
        this.showToast(`Exported as ${format.toUpperCase()}`, 'success');
    }

    /**
     * Generate Markdown export
     */
    generateMarkdownExport() {
        let md = `# Innovation Pipeline Report\n\n`;
        md += `Generated: ${new Date().toLocaleString()}\n\n`;
        md += `## Summary\n\n`;
        md += `- **Total Ideas**: ${this.processedData.totalIdeas}\n`;
        md += `- **Total Clusters**: ${this.clusters.length}\n`;
        md += `- **Processing Date**: ${formatDate(this.processedData.processedAt)}\n\n`;
        
        md += `## Clusters\n\n`;
        
        this.clusters.forEach((cluster, idx) => {
            md += `### ${idx + 1}. ${cluster.name}\n\n`;
            md += `**Theme**: ${cluster.primaryTheme}\n\n`;
            md += `**Cluster Summary**: ${cluster.size} related ideas\n\n`;
            
            md += `#### Ideas in This Cluster:\n\n`;
            cluster.ideas.forEach((idea, i) => {
                md += `${i + 1}. ${idea.text}\n`;
            });
            md += `\n`;
            
            if (cluster.ratings) {
                md += `#### Ratings:\n\n`;
                md += `- **Impact**: ${cluster.ratings.impact.level} (${cluster.ratings.impact.score}/10)\n`;
                md += `  - ${cluster.ratings.impact.explanation}\n`;
                md += `- **Effort**: ${cluster.ratings.effort.level} (${cluster.ratings.effort.score}/10)\n`;
                md += `  - ${cluster.ratings.effort.explanation}\n`;
                md += `- **Value**: ${cluster.ratings.value.score}/10\n`;
                md += `  - ${cluster.ratings.value.explanation}\n`;
                md += `- **Confidence**: ${cluster.ratings.confidence.score}/10\n\n`;
            }
            
            if (cluster.experiments && cluster.experiments.length > 0) {
                md += `#### Recommended Next Steps:\n\n`;
                cluster.experiments.forEach(exp => {
                    md += `**${exp.name}** (${exp.timeline})\n`;
                    md += `- ${exp.description}\n`;
                    md += `- ${exp.justification}\n\n`;
                });
            }
            
            md += `---\n\n`;
        });
        
        return md;
    }

    /**
     * Generate CSV export
     */
    generateCSVExport() {
        let csv = 'Cluster Name,Theme,Ideas Count,Impact Level,Impact Score,Effort Level,Effort Score,Value Score,Confidence Score,Top Experiment\n';
        
        this.clusters.forEach(cluster => {
            const impact = cluster.ratings?.impact || {};
            const effort = cluster.ratings?.effort || {};
            const value = cluster.ratings?.value || {};
            const confidence = cluster.ratings?.confidence || {};
            const topExperiment = cluster.experiments?.[0]?.name || 'N/A';
            
            csv += `"${cluster.name}","${cluster.primaryTheme}",${cluster.size},`;
            csv += `"${impact.level}",${impact.score},"${effort.level}",${effort.score},`;
            csv += `${value.score},${confidence.score},"${topExperiment}"\n`;
        });
        
        return csv;
    }

    /**
     * Download file
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * UI Helper Methods
     */
    updateInputStats() {
        const lines = this.ideaInput.value.split('\n').filter(l => l.trim().length > 0);
        document.getElementById('ideaCount').textContent = `${lines.length} idea${lines.length !== 1 ? 's' : ''}`;
    }

    updateUIState() {
        this.processIdeasBtn.disabled = this.ideas.length === 0;
        this.exportBtn.disabled = !this.processedData;
    }

    showExportModal() {
        this.exportModal.classList.add('active');
    }

    hideExportModal() {
        this.exportModal.classList.remove('active');
    }

    showLoading() {
        this.loadingOverlay.classList.add('active');
    }

    hideLoading() {
        this.loadingOverlay.classList.remove('active');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        document.getElementById('toastContainer').appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    getImpactBadgeClass(level) {
        switch (level) {
            case 'High': return 'badge-success';
            case 'Medium': return 'badge-warning';
            case 'Low': return 'badge-error';
            default: return 'badge-primary';
        }
    }

    getEffortBadgeClass(level) {
        switch (level) {
            case 'High': return 'badge-error';
            case 'Medium': return 'badge-warning';
            case 'Low': return 'badge-success';
            default: return 'badge-primary';
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Storage Methods
     */
    saveToStorage() {
        try {
            localStorage.setItem('ideaIncubator_ideas', JSON.stringify(this.ideas));
            localStorage.setItem('ideaIncubator_clusters', JSON.stringify(this.clusters));
            localStorage.setItem('ideaIncubator_processedData', JSON.stringify(this.processedData));
        } catch (error) {
            console.error('Error saving to storage:', error);
        }
    }

    loadFromStorage() {
        try {
            const ideas = localStorage.getItem('ideaIncubator_ideas');
            const clusters = localStorage.getItem('ideaIncubator_clusters');
            const processedData = localStorage.getItem('ideaIncubator_processedData');
            
            if (ideas) this.ideas = JSON.parse(ideas);
            if (clusters) this.clusters = JSON.parse(clusters);
            if (processedData) this.processedData = JSON.parse(processedData);
            
            if (this.ideas.length > 0) {
                this.renderCurrentIdeas();
            }
            
            if (this.processedData) {
                this.populateCategoryFilter();
                this.renderPipelineStats();
                this.renderClusters();
                this.renderSnapshot();
                this.pipelineSection.style.display = 'block';
                this.snapshotSection.style.display = 'block';
            }
            
            this.updateUIState();
        } catch (error) {
            console.error('Error loading from storage:', error);
        }
    }
}

// Initialize app when DOM is ready
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new IdeaIncubatorApp();
});
