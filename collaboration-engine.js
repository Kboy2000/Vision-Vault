/**
 * Collaboration Engine
 * Manages team interactions including voting, commenting, and assignments
 * Features: Upvotes/Downvotes, Comments, Team Assignments
 */

class CollaborationEngine {
    constructor() {
        this.mockUsers = [
            { id: 'u1', name: 'Alex' },
            { id: 'u2', name: 'Sarah' },
            { id: 'u3', name: 'Mike' },
            { id: 'u4', name: 'Emily' }
        ];
    }

    /**
     * Get voting metrics for an idea
     */
    getMetrics(idea) {
        return {
            upvotes: idea.votes?.up || 0,
            downvotes: idea.votes?.down || 0,
            comments: idea.comments?.length || 0,
            score: (idea.votes?.up || 0) - (idea.votes?.down || 0)
        };
    }

    /**
     * Handle a vote action
     */
    vote(idea, type) { // type: 'up' or 'down'
        if (!idea.votes) idea.votes = { up: 0, down: 0 };
        
        // Simple increment for demo (in real app would track user state)
        idea.votes[type]++;
        return idea;
    }

    /**
     * Add a comment to an idea
     */
    addComment(idea, text, author = 'You') {
        if (!idea.comments) idea.comments = [];
        
        const comment = {
            id: Date.now().toString(),
            text: text,
            author: author,
            timestamp: Date.now()
        };
        
        idea.comments.push(comment);
        return idea;
    }

    /**
     * Get mock formatted comments for demo
     */
    getMockComments(count = 2) {
        const comments = [];
        for (let i = 0; i < count; i++) {
            const user = this.mockUsers[Math.floor(Math.random() * this.mockUsers.length)];
            comments.push({
                id: `mc${i}`,
                text: `${['Great idea!', 'Needs more research.', 'I support this.', 'Let\'s discuss in standup.'][i]}`,
                author: user.name,
                timestamp: Date.now() - (Math.random() * 10000000)
            });
        }
        return comments;
    }
}
