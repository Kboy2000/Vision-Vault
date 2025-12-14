class VisualizationEngine {
    constructor() {
        this.width = 0;
        this.height = 0;
        this.svg = null;
        this.simulation = null;
        this.clusters = [];
        this.nodes = [];
        this.links = [];
    }

    initialize(containerId, clusters) {
        try {
            console.log("VizEngine Init", clusters);
            this.stop(); // Stop previous simulation
            this.container = document.getElementById(containerId);
            if (!this.container) throw new Error("Container not found: " + containerId);
            
            this.clusters = clusters;
            
            // Reset
            this.container.innerHTML = '';
            this.width = this.container.clientWidth || 800;
            this.height = 600; // Fixed height for map

            // Create SVG
            this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            this.svg.setAttribute("width", "100%");
            this.svg.setAttribute("height", this.height);
            this.svg.setAttribute("viewBox", `0 0 ${this.width} ${this.height}`);
            this.svg.style.borderRadius = "var(--radius-lg)";
            this.svg.style.background = "var(--bg-secondary)";
            this.svg.style.border = "1px solid var(--border-color)";
            this.container.appendChild(this.svg);

            this.prepareData();
            this.render();
        } catch (e) {
            console.error("Viz Error", e);
            if (this.container) this.container.innerHTML = `<div style="color:red">Error: ${e.message}</div>`;
        }
    }

    prepareData() {
        // Create Nodes
        this.nodes = this.clusters.map((c, index) => ({
            id: index,
            name: c.name,
            theme: c.primaryTheme,
            count: c.size,
            r: Math.max(30, Math.min(80, c.size * 10)), // Radius based on size
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: 0,
            vy: 0,
            color: this.getColorForTheme(c.primaryTheme)
        }));

        // Create Links (Smart Connectivity)
        this.links = [];
        const connected = new Set();
        
        // 1. Theme/Keyword Overlap Links
        for (let i = 0; i < this.clusters.length; i++) {
            let maxOverlap = 0;
            let bestTarget = -1;

            for (let j = i + 1; j < this.clusters.length; j++) {
                const overlap = this.calculateOverlap(this.clusters[i], this.clusters[j]);
                
                if (overlap > 0.1) { // 10% overlap threshold
                    this.links.push({ source: i, target: j, strength: overlap });
                    connected.add(i);
                    connected.add(j);
                }
                
                if (overlap > maxOverlap) {
                    maxOverlap = overlap;
                    bestTarget = j;
                }
            }
            
            // Ensure at least one connection for every node (except the last one if already connected)
            if (!connected.has(i) && i < this.clusters.length - 1) {
                // Connect to best match or next node if no match
                const target = bestTarget !== -1 ? bestTarget : (i + 1) % this.clusters.length;
                this.links.push({ source: i, target: target, strength: 0.1 });
                connected.add(i);
                connected.add(target);
            }
        }
    }

    calculateOverlap(c1, c2) {
        const k1 = new Set(c1.keywords || []);
        const k2 = new Set(c2.keywords || []);
        const intersection = new Set([...k1].filter(x => k2.has(x)));
        const union = new Set([...k1, ...k2]);
        return intersection.size / union.size;
    }

    getColorForTheme(theme) {
        if (!theme) theme = 'Miscellaneous';
        // Simple hash to color or preset palette
        const colors = [
            'var(--primary)', 'var(--success)', 'var(--warning)', 
            '#f472b6', '#34d399', '#60a5fa', '#a78bfa'
        ];
        let hash = 0;
        for (let i = 0; i < theme.length; i++) {
            hash = theme.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    }

    render() {
        // Simple Force Simulation Loop using requestAnimationFrame
        // We run a few static iterations to stabilize, then render
        // Actually, let's just make it animated!
        
        this.animationFrame = requestAnimationFrame(() => this.tick());
    }

    tick() {
        // Physics constants
        const centerForce = 0.02; // Reduced center pull (was 0.05)
        const repelForce = 6000; // Increased repulsion (was 2000)
        const linkForce = 0.03; // Reduced link pull (was 0.05)
        const damping = 0.9;

        // Apply Forces
        this.nodes.forEach(node => {
            // 1. Center Gravity
            node.vx += (this.width / 2 - node.x) * centerForce;
            node.vy += (this.height / 2 - node.y) * centerForce;

            // 2. Repulsion (Node-Node)
            this.nodes.forEach(other => {
                if (node === other) return;
                const dx = node.x - other.x;
                const dy = node.y - other.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist === 0) dist = 1;
                
                const minDist = node.r + other.r + 60; // Increased padding (was 20)
                if (dist < minDist * 2.5) { // Increased range of repulsion
                     const force = repelForce / (dist * dist);
                     const fx = (dx / dist) * force;
                     const fy = (dy / dist) * force;
                     node.vx += fx;
                     node.vy += fy;
                }
            });
        });

        // 3. Link Attraction
        this.links.forEach(link => {
            const source = this.nodes[link.source];
            const target = this.nodes[link.target];
            const dx = target.x - source.x;
            const dy = target.y - source.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            const force = (dist - (source.r + target.r + 100)) * linkForce; // Target distance increased
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            source.vx += fx;
            source.vy += fy;
            target.vx -= fx;
            target.vy -= fy;
        });

        // Update Positions
        this.nodes.forEach(node => {
            node.vx *= damping;
            node.vy *= damping;
            node.x += node.vx;
            node.y += node.vy;

            // Bounds
            node.x = Math.max(node.r, Math.min(this.width - node.r, node.x));
            node.y = Math.max(node.r, Math.min(this.height - node.r, node.y));
        });

        this.draw();
        
        // Stop after some time to save battery if settled? 
        // For demo, keep running or check energy.
        if (Math.abs(this.nodes[0].vx) > 0.01) {
            this.animationFrame = requestAnimationFrame(() => this.tick());
        }
    }

    draw() {
        // Clear SVG content properly (optimized diffing would be better but direct replacement is easiest for Vanilla)
        // Actually, manipulating attributes is better than clearing innerHTML
        
        let linkGroup = this.svg.querySelector('.links');
        if (!linkGroup) {
            linkGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
            linkGroup.setAttribute("class", "links");
            this.svg.appendChild(linkGroup);
        }

        let nodeGroup = this.svg.querySelector('.nodes');
        if (!nodeGroup) {
            nodeGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
            nodeGroup.setAttribute("class", "nodes");
            this.svg.appendChild(nodeGroup);
        }

        // Draw Links
        // Naive redraw: clear and re-add (inefficient but fine for < 50 nodes)
        linkGroup.innerHTML = ''; 
        this.links.forEach((link, i) => {
            const source = this.nodes[link.source];
            const target = this.nodes[link.target];
            const el = document.createElementNS("http://www.w3.org/2000/svg", "line");
            el.setAttribute("x1", source.x);
            el.setAttribute("y1", source.y);
            el.setAttribute("x2", target.x);
            el.setAttribute("x2", target.x);
            el.setAttribute("y2", target.y);
            el.setAttribute("stroke", "var(--text-secondary)");
            el.setAttribute("stroke-width", Math.max(1, link.strength * 5));
            el.setAttribute("opacity", "0.5");
            linkGroup.appendChild(el);
        });

        // Draw Nodes
        nodeGroup.innerHTML = '';
        this.nodes.forEach(node => {
            const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
            g.setAttribute("transform", `translate(${node.x},${node.y})`);
            g.style.cursor = 'pointer';

            // Circle
            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("r", node.r);
            circle.setAttribute("fill", node.color);
            circle.setAttribute("opacity", "0.8");
            circle.setAttribute("stroke", "#fff");
            circle.setAttribute("stroke-width", "2");
            
            // Text
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("dy", "0.3em");
            text.setAttribute("fill", "#fff");
            text.setAttribute("font-size", "12px");
            text.setAttribute("font-weight", "600");
            text.style.pointerEvents = "none";
            text.textContent = node.name.substring(0, 15);

            // Hover interactions could be added here
            g.innerHTML = `<title>${node.name} (${node.count} ideas)\nTheme: ${node.theme}</title>`; // Simple tooltip

            g.appendChild(circle);
            g.appendChild(text);
            nodeGroup.appendChild(g);
        });
    }

    stop() {
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    }
}
