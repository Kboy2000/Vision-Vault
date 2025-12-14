/**
 * Main Application Controller
 * Orchestrates the AI Idea Incubator pipeline and UI interactions
 */

class App {
    constructor() {
        // State
        this.ideas = [];
        this.clusters = [];
        this.ideas = [];
        this.clusters = [];
        this.processed = false;
        this.theme = localStorage.getItem('theme') || 'light';
        this.currentView = 'pipeline'; // Default view

        // DOM Elements
        this.elements = {
            input: document.getElementById('ideaInput'),
            ideaCount: document.getElementById('ideaCount'),
            addBtn: document.getElementById('addIdeasBtn'),
            loadSampleBtn: document.getElementById('loadSampleBtn'),
            processBtn: document.getElementById('processIdeasBtn'),
            clearBtn: document.getElementById('clearAllBtn'),
            exportBtn: document.getElementById('exportBtn'),
            themeToggle: document.getElementById('themeToggle'),
            
            clearBtn: document.getElementById('clearAllBtn'),
            exportBtn: document.getElementById('exportBtn'),
            themeToggle: document.getElementById('themeToggle'),
            
            navBtns: document.querySelectorAll('.nav-btn'),
            smartSearch: document.getElementById('smartSearchInput'),
            
            dashboardSection: document.getElementById('dashboardSection'),
            dashboardContent: document.getElementById('dashboardContent'),
            
            inputSection: document.getElementById('inputSection'),
            pipelineSection: document.getElementById('pipelineSection'),
            snapshotSection: document.getElementById('snapshotSection'),
            
            currentIdeasContainer: document.getElementById('currentIdeasContainer'),
            currentIdeasList: document.getElementById('currentIdeasList'),
            totalIdeasCount: document.getElementById('totalIdeasCount'),
            
            pipelineStats: document.getElementById('pipelineStats'),
            clustersGrid: document.getElementById('clustersGrid'),
            snapshotContent: document.getElementById('snapshotContent'),
            
            sortBy: document.getElementById('sortBy'),
            filterCategory: document.getElementById('filterCategory'),
            
            loadingOverlay: document.getElementById('loadingOverlay'),
            exportModal: document.getElementById('exportModal'),
            exportModalClose: document.getElementById('exportModalClose'),
            exportModalOverlay: document.getElementById('exportModalOverlay'),
            toastContainer: document.getElementById('toastContainer'),
            visualizationSection: document.getElementById('visualizationSection')
        };


        // Initialize engines
        this.clusteringEngine = new ClusteringEngine();
        this.categorizationEngine = new CategorizationEngine();
        this.ratingEngine = new RatingEngine();

        this.experimentEngine = new ExperimentEngine();
        this.qualityEngine = new QualityEngine();
        this.dashboardEngine = new DashboardEngine();
        this.lifecycleEngine = new LifecycleEngine();
        this.collaborationEngine = new CollaborationEngine();
        this.refinementEngine = new RefinementEngine();
        this.visualizationEngine = new VisualizationEngine();


        this.init();
    }

    init() {
        this.loadFromStorage();
        this.setupEventListeners();
        this.renderCurrentIds();
        this.updateStats();
        this.initTheme();
        
        // Initialize engines only if we have processed data
        if (this.processed && this.clusters.length > 0) {
            // Engines are stateless, no init needed
        }
    }

    setupEventListeners() {
        this.elements.addBtn.addEventListener('click', () => this.addIdeas());
        this.elements.loadSampleBtn.addEventListener('click', () => this.loadSampleIdeas());
        this.elements.processBtn.addEventListener('click', () => this.processIdeas());
        this.elements.clearBtn.addEventListener('click', () => this.clearAll());
        this.elements.exportBtn.addEventListener('click', () => this.showExportModal());
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        this.elements.sortBy.addEventListener('change', () => this.renderPipeline());
        this.elements.filterCategory.addEventListener('change', () => this.renderPipeline());
        
        // Export modal interactions
        this.elements.exportModalClose.addEventListener('click', () => this.hideExportModal());
        this.elements.exportModalOverlay.addEventListener('click', () => this.hideExportModal());
        document.querySelectorAll('.export-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                this.exportData(format);
            });
        });

        // View Navigation
        this.elements.navBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.dataset.view;
                this.switchView(view);
            });
        });

        // Smart Search
        this.elements.smartSearch.addEventListener('input', (e) => {
            Utils.debounce(() => this.smartSearch(e.target.value), 300)();
        });

        // Remove idea event delegation
        this.elements.currentIdeasList.addEventListener('click', (e) => {
            if (e.target.closest('.idea-remove')) {
                const id = e.target.closest('.idea-remove').dataset.id;
                this.removeIdea(id);
            }
        });

        // Collaboration Controls Delegation
        this.elements.clustersGrid.addEventListener('click', (e) => {
            const voteBtn = e.target.closest('.control-vote');
            const commentBtn = e.target.closest('.control-comment');

            if (voteBtn) {
                this.handleVote(voteBtn.dataset.id);
            } else if (commentBtn) {
                this.handleComment(commentBtn.dataset.id);
            }
        });
    }

    loadFromStorage() {
        const savedData = localStorage.getItem('aiIdeaIncubator');
        if (savedData) {
            const data = JSON.parse(savedData);
            this.ideas = data.ideas || [];
            this.clusters = data.clusters || [];
            this.processed = data.processed || false;

            if (this.processed) {
                this.showPipeline();
            }
        }
    }

    saveToStorage() {
        const data = {
            ideas: this.ideas,
            clusters: this.clusters,
            processed: this.processed
        };
        localStorage.setItem('aiIdeaIncubator', JSON.stringify(data));
    }

    addIdeas() {
        const text = this.elements.input.value.trim();
        if (!text) {
            this.showToast('Please enter some ideas first', 'info');
            return;
        }

        const lines = text.split('\n').filter(line => line.trim().length > 0);
        const newIdeas = lines.map(line => ({
            id: Utils.generateId(),
            text: line.trim(),
            timestamp: Date.now(),
            status: this.lifecycleEngine.getInitialStatus(),
            votes: { up: 0, down: 0 },
            comments: []
        }));

        this.ideas = [...this.ideas, ...newIdeas];
        this.processed = false; // Reset processing status when new ideas are added
        this.elements.input.value = '';
        
        this.saveToStorage();
        this.renderCurrentIds();
        this.updateStats();
        this.showToast(`Added ${newIdeas.length} ideas`, 'success');
        
        // Hide pipeline if we added new ideas that need processing
        if (this.processed === false) {
            this.elements.pipelineSection.style.display = 'none';
            this.elements.snapshotSection.style.display = 'none';
        }
    }

    removeIdea(id) {
        this.ideas = this.ideas.filter(i => i.id !== id);
        this.processed = false;
        this.saveToStorage();
        this.renderCurrentIds();
        this.updateStats();
        
        this.elements.pipelineSection.style.display = 'none';
        this.elements.snapshotSection.style.display = 'none';
        
        this.showToast('Idea removed', 'info');
    }

    clearAll() {
        if (confirm('Are you sure you want to clear all ideas and data?')) {
            this.ideas = [];
            this.clusters = [];
            this.processed = false;
            this.elements.input.value = ''; // Clear input field
            localStorage.removeItem('aiIdeaIncubator');
            this.renderCurrentIds();
            this.updateStats();
            
            this.elements.pipelineSection.style.display = 'none';
            this.elements.snapshotSection.style.display = 'none';
            this.elements.visualizationSection.style.display = 'none';
            this.elements.currentIdeasContainer.style.display = 'none';
            
            // Explicitly clear map
            const mapContainer = document.getElementById('ideaMap');
            if (mapContainer) mapContainer.innerHTML = '';
            
            this.showToast('All data cleared', 'info');
            
            // Refresh view
            if (this.currentView === 'map') {
                this.renderMap();
            } else if (this.currentView === 'dashboard') {
                this.renderDashboard(); // Clear stats
            }
        }
    }

    loadSampleIdeas() {
        const samples = [
            "Implement dark mode for better night viewing",
            "Create a mobile app for on-the-go access",
            "Add automated weekly email reports",
            "Integrate with Slack for team notifications",
            "Build an AI chatbot for customer support",
            "Optimize image loading for faster page speed",
            "Add social authentication (Google, GitHub)",
            "Create a public roadmap for user voting",
            "Implement A/B testing framework",
            "Add multi-language support",
            "Develop a referral program for growth",
            "Create a components library for UI consistency",
            "Add exporting to PDF and CSV",
            "Implement two-factor authentication",
            "Design a new onboarding flow for new users"
        ];
        
        this.elements.input.value = samples.join('\n');
        this.showToast('Sample ideas loaded', 'info');
    }

    async processIdeas() {
        if (this.ideas.length === 0) {
            this.showToast('No ideas to process', 'error');
            return;
        }

        this.elements.loadingOverlay.classList.add('active');

        // Simulate async processing for UI feedback
        setTimeout(() => {
            try {
                // 1. Evaluate Quality
                this.ideas = this.ideas.map(idea => ({
                    ...idea,
                    quality: this.qualityEngine.evaluateIdea(idea, this.ideas)
                }));

                // 2. Cluster Ideas
                this.clusters = this.clusteringEngine.clusterIdeas(this.ideas);
                
                // 3. Categorize Clusters
                this.clusters = this.clusters.map(cluster => 
                    this.categorizationEngine.categorizeCluster(cluster)
                );
                
                // 4. Rate Clusters
                this.clusters = this.clusters.map(cluster => 
                    this.ratingEngine.rateCluster(cluster)
                );
                
                // 5. Generate Recommendations
                this.clusters = this.clusters.map(cluster => 
                    this.experimentEngine.recommendExperiments(cluster)
                );

                // 6. Analyze Refinements (New)
                this.refinements = this.refinementEngine.analyzeRefinements(this.ideas);

                this.processed = true;
                this.saveToStorage();
                
                this.showPipeline();
                this.populateCategoryFilter();
                
                this.elements.loadingOverlay.classList.remove('active');
                this.showToast('Innovation pipeline generated!', 'success');
                
                // Scroll to results
                if (this.currentView === 'dashboard') {
                    this.renderDashboard();
                } else {
                    this.elements.pipelineSection.scrollIntoView({ behavior: 'smooth' });
                }
                
            } catch (error) {
                console.error(error);
                this.elements.loadingOverlay.classList.remove('active');
                this.showToast('Error processing ideas', 'error');
            }
        }, 1500);
    }

    showPipeline() {
        this.elements.pipelineSection.style.display = 'none';
        this.elements.dashboardSection.style.display = 'none';
        this.elements.visualizationSection.style.display = 'none';

        if (this.currentView === 'dashboard') {
            this.elements.dashboardSection.style.display = 'block';
            this.renderDashboard();
        } else if (this.currentView === 'map') {
            this.elements.visualizationSection.style.display = 'block';
            this.renderMap();
        } else {
            this.elements.pipelineSection.style.display = 'block';
            this.renderPipeline();
        }
        this.elements.snapshotSection.style.display = 'block';
    }

    renderMap() {
        // Hide input section for full screen map
        if (this.elements.inputSection) {
            this.elements.inputSection.style.display = 'none';
        }

        if (!this.processed) {
            const container = document.getElementById('ideaMap');
            if (container) {
                container.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--text-secondary);">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">📊</div>
                        <h3>No Data to Visualize</h3>
                        <p>Please process your ideas first to generate the network map.</p>
                    </div>
                `;
            }
            return;
        }

        requestAnimationFrame(() => {
            console.log('Rendering Map...', this.clusters.length, 'clusters');
            this.visualizationEngine.initialize('ideaMap', this.clusters);
        });
    }

    switchView(viewName) {
        this.currentView = viewName;
        
        // Update Nav
        this.elements.navBtns.forEach(btn => {
            if (btn.dataset.view === viewName) btn.classList.add('active');
            else btn.classList.remove('active');
        });

        if (this.processed) {
            this.showPipeline();
        }
    }

    smartSearch(query) {
        if (!query || query.length < 3) {
            this.renderPipeline(); // Reset
            return;
        }

        const lowerQuery = query.toLowerCase();
        // Client-side 'semantic' search using keyword matching and theme relevance
        const filteredClusters = this.clusters.filter(c => {
            // Check cluster name/theme
            if (c.name.toLowerCase().includes(lowerQuery) || c.primaryTheme.toLowerCase().includes(lowerQuery)) return true;
            
            // Check idea content
            if (c.ideas.some(i => i.text.toLowerCase().includes(lowerQuery))) return true;
            
            // Check keywords (simulated semantic match)
            if (c.keywords.some(k => k.toLowerCase().includes(lowerQuery))) return true;
            
            return false;
        });

        // Use internal render logic but with filtered list
        this.renderFilteredPipeline(filteredClusters);
    }

    renderFilteredPipeline(clusters) {
        this.elements.clustersGrid.innerHTML = clusters.map(cluster => this.createClusterCard(cluster)).join('');
        this.updatePipelineStats(clusters);
    }

    renderDashboard() {
        if (!this.processed) return;
        
        const stats = this.dashboardEngine.generateStats(this.clusters, this.ideas);
        const trends = this.dashboardEngine.getTrendAnalysis(this.clusters);
        
        this.elements.dashboardContent.innerHTML = `
            <div class="dashboard-card">
                <h3>Key Metrics</h3>
                <div class="stat-row">
                    <span>Total Ideas</span>
                    <strong>${stats.totalIdeas}</strong>
                </div>
                <div class="stat-row">
                    <span>Clusters Formed</span>
                    <strong>${stats.totalClusters}</strong>
                </div>
                <div class="stat-row">
                    <span>High Value Opportunities</span>
                    <strong style="color: var(--success)">${stats.roiSegments.high}</strong>
                </div>
            </div>

            <div class="dashboard-card">
                <h3>Top Emerging Themes</h3>
                ${stats.topThemes.map((t, i) => `
                    <div class="stat-row">
                        <span>${i+1}. ${t.theme}</span>
                        <strong>${t.count}</strong>
                    </div>
                `).join('')}
            </div>

            <div class="dashboard-card">
                <h3>AI Insights & Trends</h3>
                ${trends.length > 0 ? trends.map(t => `
                    <div style="margin-bottom: 1rem;">
                        <div style="font-weight: 600; color: var(--primary-light); margin-bottom: 0.25rem;">${t.title}</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary);">${t.description}</div>
                    </div>
                `).join('') : '<div style="color: var(--text-tertiary)">No significant trends detected yet.</div>'}
            </div>
            
            <div class="dashboard-card" style="grid-column: 1 / -1;">
                <h3>Refinement Opportunities</h3>
                ${this.refinements && this.refinements.length > 0 ? this.refinements.slice(0, 3).map(r => `
                    <div style="background: var(--bg-tertiary); padding: 1rem; border-radius: var(--radius-sm); margin-bottom: 0.5rem; border-left: 3px solid var(--accent);">
                        <div style="font-weight: 600; display: flex; justify-content: space-between;">
                            <span>${r.title}</span>
                            <span style="font-size: 0.8rem; background: var(--bg-card); padding: 2px 8px; border-radius: 12px;">${r.actionLabel}</span>
                        </div>
                        <p style="font-size: 0.9rem; color: var(--text-secondary); margin-top: 0.25rem;">${r.description}</p>
                    </div>
                `).join('') : '<p style="color: var(--text-tertiary);">No processing data available or no refinements found.</p>'}
            </div>

            <div class="dashboard-card" style="grid-column: 1 / -1;">
                <h3>ROI Distribution</h3>
                <div style="display: flex; height: 24px; border-radius: 12px; overflow: hidden; margin-top: 1rem;">
                    <div style="width: ${(stats.roiSegments.high / stats.totalClusters * 100) || 0}%; background: var(--success);" title="High Value"></div>
                    <div style="width: ${(stats.roiSegments.medium / stats.totalClusters * 100) || 0}%; background: var(--warning);" title="Medium Value"></div>
                    <div style="width: ${(stats.roiSegments.low / stats.totalClusters * 100) || 0}%; background: var(--error);" title="Low Value"></div>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.8rem; color: var(--text-secondary);">
                    <span>High Value (${stats.roiSegments.high})</span>
                    <span>Medium Value (${stats.roiSegments.medium})</span>
                    <span>Low Value (${stats.roiSegments.low})</span>
                </div>
            </div>
        `;
    }

    updatePipelineStats(clusters) {
         // Render Stats (Refactored from renderPipeline to support filtering)
        const totalClusters = clusters.length;
        const highValue = clusters.filter(c => c.ratings.value.score >= 7).length;
        const quickWins = clusters.filter(c => c.ratings.impact.level === 'High' && c.ratings.effort.level === 'Low').length;
        
        this.elements.pipelineStats.innerHTML = `
            <div class="stat-card">
                <div class="stat-label">Displayed Clusters</div>
                <div class="stat-value">${totalClusters}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">High Value Opportunities</div>
                <div class="stat-value">${highValue}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Quick Wins</div>
                <div class="stat-value">${quickWins}</div>
            </div>
        `;
    }

    renderCurrentIds() {
        if (this.ideas.length > 0) {
            this.elements.currentIdeasContainer.style.display = 'block';
            this.elements.currentIdeasList.innerHTML = this.ideas.map(idea => `
                <div class="idea-item">
                    <span class="idea-text">${Utils.escapeHtml(idea.text)}</span>
                    <button class="idea-remove" data-id="${idea.id}" title="Remove">×</button>
                </div>
            `).join('');
            this.elements.totalIdeasCount.textContent = this.ideas.length;
            this.elements.ideaCount.textContent = `${this.ideas.length} ideas added`;
        } else {
            this.elements.currentIdeasContainer.style.display = 'none';
            this.elements.ideaCount.textContent = '0 ideas';
        }
    }

    updateStats() {
        // Update any input stats if needed
    }

    renderPipeline() {
        const sortBy = this.elements.sortBy.value;
        const filterCat = this.elements.filterCategory.value;

        // Filter
        let displayClusters = this.clusters;
        if (filterCat !== 'all') {
            displayClusters = this.clusters.filter(c => c.primaryTheme === filterCat);
        }

        // Sort
        displayClusters.sort((a, b) => {
            if (sortBy === 'priority') {
                const scoreA = (a.ratings.impact.score * 0.6) + (a.ratings.value.score * 0.4);
                const scoreB = (b.ratings.impact.score * 0.6) + (b.ratings.value.score * 0.4);
                return scoreB - scoreA;
            } else if (sortBy === 'value') {
                return b.ratings.value.score - a.ratings.value.score;
            } else if (sortBy === 'impact') {
                return b.ratings.impact.score - a.ratings.impact.score;
            } else if (sortBy === 'size') {
                return b.size - a.size;
            }
            return 0;
        });

        // Render Stats/Grid
        this.updatePipelineStats(displayClusters);
        this.elements.clustersGrid.innerHTML = displayClusters.map(cluster => this.createClusterCard(cluster)).join('');
    }

    createClusterCard(cluster) {
        const experiment = cluster.experiments && cluster.experiments.length > 0 ? cluster.experiments[0] : {
            name: 'No recommendation',
            timeline: 'N/A',
            nextSteps: ['No steps generated'],
            justification: 'Could not generate specific recommendation.'
        };
        
        return `
            <div class="cluster-card">
                <div class="cluster-header">
                    <div class="cluster-meta">
                        <span class="badge badge-primary">${cluster.primaryTheme}</span>
                        <span class="badge badge-secondary">${cluster.size} Ideas</span>
                        ${cluster.ratings.value.score >= 8 ? '<span class="badge badge-success">Top Pick</span>' : ''}
                    </div>
                    <h3 class="cluster-title">${cluster.name}</h3>
                    <p class="cluster-summary">
                        Group of ideas focused on <strong>${cluster.keywords.slice(0, 3).join(', ')}</strong>.
                    </p>
                </div>
                
                <div class="cluster-ideas">
                    <div class="cluster-ideas-title">Included Ideas:</div>
                    <div class="cluster-ideas-list">
                        ${cluster.ideas.slice(0, 3).map(idea => {
                            const metrics = this.collaborationEngine.getMetrics(idea);
                            return `
                            <div class="cluster-idea">
                                <div style="display: flex; align-items: start;">
                                    <span class="status-dot" style="background: ${this.lifecycleEngine.getStatusDetails(idea.status || 'submitted').color}; margin-top: 6px;" title="${this.lifecycleEngine.getStatusDetails(idea.status || 'submitted').label}"></span>
                                    <span>${Utils.truncate(idea.text, 80)}</span>
                                </div>
                                <div class="idea-controls">
                                    <button class="control-btn control-vote" data-id="${idea.id}" title="Vote Up">
                                        👍 <span class="control-count">${metrics.score}</span>
                                    </button>
                                    <button class="control-btn control-comment" data-id="${idea.id}" title="Add Comment">
                                        💬 <span class="control-count">${metrics.comments}</span>
                                    </button>
                                </div>
                            </div>
                        `;}).join('')}
                        ${cluster.ideas.length > 3 ? `<div style="font-size: 0.8rem; color: var(--text-tertiary);">+${cluster.ideas.length - 3} more...</div>` : ''}
                    </div>
                </div>

                <div class="cluster-ratings">
                    <div class="rating-item">
                        <span class="rating-label">Impact</span>
                        <span class="rating-value" style="color: ${this.getScoreColor(cluster.ratings.impact.score)}">${cluster.ratings.impact.level}</span>
                        <span class="rating-explanation">${cluster.ratings.impact.explanation}</span>
                    </div>
                    <div class="rating-item">
                        <span class="rating-label">Quality</span>
                        <span class="rating-value">${this.getClusterQuality(cluster)}%</span>
                        <span class="rating-explanation">Avg. Clarity & Originality</span>
                    </div>
                    <div class="rating-item">
                        <span class="rating-label">Effort</span>
                        <span class="rating-value">${cluster.ratings.effort.level}</span>
                        <span class="rating-explanation">${cluster.ratings.effort.explanation}</span>
                    </div>
                </div>

                <div class="cluster-experiments">
                    <div class="experiment-card">
                        <div class="experiment-header">
                            <span class="experiment-name">🧪 ${experiment.name}</span>
                            <span class="experiment-timeline">⏱️ ${experiment.timeline}</span>
                        </div>
                        <p class="experiment-description">${experiment.nextSteps[0]}</p>
                        <p class="experiment-justification">"${experiment.justification}"</p>
                    </div>
                </div>
            </div>
        `;
    }

    getScoreColor(score) {
        if (score >= 8) return 'var(--success)';
        if (score >= 5) return 'var(--warning)';
        return 'var(--error)';
    }

    getClusterQuality(cluster) {
        if (!cluster.ideas || cluster.ideas.length === 0) return 0;
        const total = cluster.ideas.reduce((acc, idea) => {
            // Check if quality exists (for old data)
            const q = idea.quality ? (idea.quality.clarity + idea.quality.originality) / 2 : 50;
            return acc + q;
        }, 0);
        return Math.round(total / cluster.ideas.length);
    }

    renderSnapshot() {
        // Calculate category distribution
        const catDistribution = {};
        this.clusters.forEach(c => {
            catDistribution[c.primaryTheme] = (catDistribution[c.primaryTheme] || 0) + c.size;
        });
        
        // Sort categories by frequency
        const sortedCats = Object.entries(catDistribution)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        this.elements.snapshotContent.innerHTML = `
            <div class="snapshot-grid">
                <div>
                    <h3>Top Themes by Volume</h3>
                    <ul style="list-style: none; margin-top: 1rem;">
                        ${sortedCats.map(([theme, count]) => `
                            <li style="margin-bottom: 0.5rem; display: flex; justify-content: space-between;">
                                <span>${theme}</span>
                                <span style="font-weight: 700; color: var(--primary);">${count} ideas</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
                <div>
                    <h3>Recommended Focus Areas</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 1rem;">Based on Value Score > 7</p>
                    ${this.clusters.filter(c => c.ratings.value.score > 7).slice(0, 3).map(c => `
                        <div style="margin-bottom: 0.5rem; padding: 0.5rem; background: var(--bg-tertiary); border-radius: var(--radius-sm);">
                            <div style="font-weight: 600;">${c.name}</div>
                            <div style="font-size: 0.8rem; color: var(--success);">${c.experiments[0]?.name || 'Recommendation'}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    populateCategoryFilter() {
        const categories = [...new Set(this.clusters.map(c => c.primaryTheme))].sort();
        this.elements.filterCategory.innerHTML = '<option value="all">All Categories</option>' + 
            categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    }

    showExportModal() {
        if (!this.processed) {
            this.showToast('Process ideas first before exporting', 'error');
            return;
        }
        this.elements.exportModal.classList.add('active');
    }

    hideExportModal() {
        this.elements.exportModal.classList.remove('active');
    }

    exportData(format) {
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `innovation-pipeline-${timestamp}`;
        let content = '';
        let type = '';

        if (format === 'json') {
            content = JSON.stringify({
                metadata: { date: timestamp, totalClusters: this.clusters.length },
                pipeline: this.clusters
            }, null, 2);
            type = 'application/json';
        } else if (format === 'markdown') {
            content = `# Innovation Pipeline Report\nDate: ${timestamp}\n\n`;
            this.clusters.forEach(c => {
                const exp = c.experiments[0] || {};
                content += `## ${c.name}\n`;
                content += `**Theme:** ${c.primaryTheme} | **ideas:** ${c.size}\n`;
                content += `**Impact:** ${c.ratings.impact.level} | **Effort:** ${c.ratings.effort.level}\n`;
                content += `> ${exp.justification || ''}\n\n`;
                content += `**Next Step:** ${exp.name || 'N/A'} - ${(exp.nextSteps || []).join(' ')}\n\n`;
            });
            type = 'text/markdown';
        } else if (format === 'csv') {
            content = 'Cluster Name,Theme,Idea Count,Impact,Effort,Value,Recommendation\n';
            this.clusters.forEach(c => {
                const exp = c.experiments[0] || {};
                const line = [
                    `"${c.name}"`,
                    c.primaryTheme,
                    c.size,
                    c.ratings.impact.score,
                    c.ratings.effort.score,
                    c.ratings.value.score,
                    `"${exp.name || 'N/A'}"`
                ].join(',');
                content += line + '\n';
            });
            type = 'text/csv';
        }

        const blob = new window.Blob([content], { type: type });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        this.hideExportModal();
        this.showToast(`Exported as ${format.toUpperCase()}`, 'success');
        this.hideExportModal();
        this.showToast(`Exported as ${format.toUpperCase()}`, 'success');
    }

    showNotificationModal() {
        if (!this.processed) {
            this.showToast('Process ideas first to see digest preview', 'info');
        }
        
        // Render preview
        if (this.processed && this.clusters.length > 0) {
            this.elements.digestPreview.innerHTML = this.notificationEngine.generateDigest(this.clusters);
        } else {
            this.elements.digestPreview.innerHTML = '<div style="color:gray; text-align:center; padding:2rem;">Data needed for preview</div>';
        }

        this.elements.notificationModal.classList.add('active');
    }

    hideNotificationModal() {
        this.elements.notificationModal.classList.remove('active');
    }

    async saveDigestSettings() {
        const frequency = this.elements.digestFrequency.value;
        const recipients = this.elements.digestRecipients.value;

        if (frequency !== 'off' && !recipients) {
            this.showToast('Please enter recipient emails', 'error');
            return;
        }

        this.notificationEngine.configure({
            enabled: frequency !== 'off',
            frequency,
            recipients
        });

        this.elements.saveDigestBtn.textContent = 'Sending...';
        
        await this.notificationEngine.sendTestEmail();
        
        this.elements.saveDigestBtn.innerHTML = '<span>💾</span> Save & Send Test';
        this.hideNotificationModal();
        this.showToast('Settings saved & test email sent!', 'success');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        this.elements.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    initTheme() {
        // Apply saved theme
        document.documentElement.setAttribute('data-theme', this.theme);
        this.updateThemeIcon();
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.theme);
        localStorage.setItem('theme', this.theme);
        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const lightIcon = this.elements.themeToggle.querySelector('.theme-icon-light');
        const darkIcon = this.elements.themeToggle.querySelector('.theme-icon-dark');
        
        if (this.theme === 'dark') {
            lightIcon.style.display = 'none';
            darkIcon.style.display = 'block';
        } else {
            lightIcon.style.display = 'block';
            darkIcon.style.display = 'none';
        }
    }

    handleVote(ideaId) {
        const idea = this.ideas.find(i => i.id === ideaId);
        if (idea) {
            this.collaborationEngine.vote(idea, 'up');
            this.saveToStorage();
            // Re-render only current view logic
            if (this.currentView === 'pipeline') {
                 // In a real app we'd update just the DOM node, but here re-render all for simplicity
                 this.renderPipeline();
            }
            this.showToast('Voted up!', 'success');
        }
    }

    handleComment(ideaId) {
        const idea = this.ideas.find(i => i.id === ideaId);
        if (idea) {
            // Mock comment input
            const text = prompt('Add a comment to this idea:');
            if (text && text.trim()) {
                this.collaborationEngine.addComment(idea, text.trim());
                this.saveToStorage();
                if (this.currentView === 'pipeline') {
                    this.renderPipeline();
                }
                this.showToast('Comment added', 'success');
            }
        }
    }
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
