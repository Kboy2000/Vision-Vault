/**
 * Lifecycle Engine
 * Manages the status transitions of ideas through the innovation pipeline
 * Statuses: Submitted, Reviewing, Prioritized, In Experiment, Implemented, Archived
 */

class LifecycleEngine {
    constructor() {
        this.statuses = [
            { id: 'submitted', label: 'Submitted', color: 'var(--text-secondary)' },
            { id: 'reviewing', label: 'Being Reviewed', color: 'var(--warning)' },
            { id: 'prioritized', label: 'Prioritized', color: 'var(--primary)' },
            { id: 'experiment', label: 'In Experiment', color: 'var(--accent)' },
            { id: 'implemented', label: 'Implemented', color: 'var(--success)' },
            { id: 'archived', label: 'Archived', color: 'var(--text-tertiary)' }
        ];
    }

    /**
     * Get the default status for a new idea
     */
    getInitialStatus() {
        return 'submitted';
    }

    /**
     * Get status details including label and color
     */
    getStatusDetails(statusId) {
        return this.statuses.find(s => s.id === statusId) || this.statuses[0];
    }

    /**
     * Get next logical status in value chain
     */
    getNextStatus(currentStatusId) {
        const index = this.statuses.findIndex(s => s.id === currentStatusId);
        if (index === -1 || index === this.statuses.length - 1) return currentStatusId;
        return this.statuses[index + 1].id;
    }

    /**
     * Validate and update status
     */
    updateStatus(idea, newStatusId) {
        if (!this.statuses.find(s => s.id === newStatusId)) {
            console.error('Invalid status:', newStatusId);
            return idea.status;
        }
        return newStatusId;
    }
}
