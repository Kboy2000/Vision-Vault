# 🔮 Vision Vault

**Transform raw ideas into organized innovation pipelines with AI-powered analysis**

Vision Vault is an intelligent idea management system that helps teams capture, analyze, and prioritize innovation opportunities. Using advanced clustering algorithms and AI-powered categorization, it automatically organizes ideas into actionable clusters with quality scoring, impact analysis, and experiment recommendations.

![Vision Vault Dashboard](https://img.shields.io/badge/Status-Production%20Ready-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

### Core Intelligence
- **🤖 AI-Powered Clustering** - Automatically groups similar ideas using semantic similarity
- **📊 Quality Scoring** - Evaluates ideas based on clarity, originality, and feasibility
- **🎯 Smart Categorization** - Assigns themes and categories using keyword analysis
- **⚡ Impact Rating** - Scores clusters on value, effort, and potential ROI

### Collaboration & Workflow
- **👥 Team Collaboration** - Vote, comment, and discuss ideas with your team
- **🔄 Lifecycle Tracking** - Track ideas from submission through implementation
- **🔍 Semantic Search** - Find ideas using intelligent keyword matching
- **🔀 Auto-Merge/Split** - Get suggestions to refine cluster organization

### Visualization & Reporting
- **🗺️ Network Map** - Interactive force-directed graph showing idea relationships
- **📈 Analytics Dashboard** - Real-time insights on innovation trends and metrics
- **📤 Export Options** - Download pipelines as JSON, Markdown, or CSV

### User Experience
- **🌓 Dark/Light Mode** - Comfortable viewing in any environment
- **💾 Auto-Save** - Never lose your work with localStorage persistence
- **📱 Responsive Design** - Works seamlessly on desktop and mobile
- **🎨 Modern UI** - Clean, intuitive interface with smooth animations

## 🚀 Quick Start

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Kboy2000/Vision-Vault.git
   cd Vision-Vault
   ```

2. **Open in browser**
   ```bash
   # Simply open index.html in your browser
   # Or use a local server:
   python -m http.server 8000
   # Then visit http://localhost:8000
   ```

No build process or dependencies required! Vision Vault is a pure client-side application.

## 📖 Usage Guide

### 1. Add Ideas
- Enter ideas in the text area (one per line)
- Click **"+ Add Ideas"** or use the **"Load Sample Ideas"** button
- Ideas are automatically saved to localStorage

### 2. Process Ideas
- Click **"✨ Process Ideas"** to run the AI analysis
- The system will:
  - Score each idea for quality
  - Cluster similar ideas together
  - Assign categories and themes
  - Rate clusters by impact and value
  - Generate experiment recommendations

### 3. Explore Results

**Pipeline View** (Default)
- Browse all clusters sorted by priority
- Filter by category or sort by value/impact
- View included ideas and quality metrics
- See recommended experiments

**Dashboard View**
- Key metrics and ROI distribution
- Emerging themes analysis
- Refinement opportunities
- Trend insights

**Map View**
- Interactive network visualization
- See connections between idea clusters
- Explore relationships and themes

### 4. Collaborate
- **Vote** on ideas (👍/👎)
- **Comment** to add feedback
- Track **lifecycle status** (Submitted → In Review → Approved → In Progress → Completed)

### 5. Export
- Click **"📥 Export"** to download your pipeline
- Choose from JSON, Markdown, or CSV formats

## 🏗️ Architecture

### AI Engines

| Engine | Purpose |
|--------|---------|
| **ClusteringEngine** | Groups ideas using TF-IDF and cosine similarity |
| **CategorizationEngine** | Assigns themes from 15+ predefined categories |
| **RatingEngine** | Scores clusters on impact, effort, and value |
| **QualityEngine** | Evaluates idea clarity, originality, and feasibility |
| **ExperimentEngine** | Recommends validation experiments (MVP, A/B tests, etc.) |
| **DashboardEngine** | Generates analytics and trend insights |
| **LifecycleEngine** | Manages idea status transitions |
| **CollaborationEngine** | Handles voting and commenting |
| **RefinementEngine** | Suggests merge/split opportunities |
| **VisualizationEngine** | Renders force-directed network graphs |

### Tech Stack
- **Frontend**: Vanilla JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Variables
- **Storage**: localStorage API
- **Visualization**: SVG with force simulation

## 🎯 Use Cases

- **Product Teams** - Prioritize feature requests and product ideas
- **Innovation Labs** - Organize and evaluate innovation initiatives
- **Hackathons** - Quickly cluster and assess project proposals
- **Research Teams** - Categorize research directions and hypotheses
- **Startups** - Validate and prioritize business ideas

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern web standards
- Inspired by design thinking and innovation management best practices
- Uses TF-IDF and cosine similarity for semantic clustering

## 📧 Contact

**Project Link**: [https://github.com/Kboy2000/Vision-Vault](https://github.com/Kboy2000/Vision-Vault)

---

Made with ❤️ for innovators and idea generators
