class NotificationEngine {
    constructor() {
        this.settings = {
            enabled: false,
            frequency: 'weekly', // weekly, daily
            recipients: ''
        };
    }

    configure(settings) {
        this.settings = { ...this.settings, ...settings };
        console.log('Notification Settings Updated:', this.settings);
        return this.settings;
    }

    generateDigest(clusters) {
        const topClusters = clusters
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3);

        const date = new Date().toLocaleDateString();

        return `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                <div style="text-align: center; border-bottom: 2px solid #6366f1; padding-bottom: 20px; margin-bottom: 20px;">
                    <h1 style="color: #1e293b; margin: 0;">Vision Vault Digest</h1>
                    <p style="color: #64748b; margin: 5px 0 0;">Innovation Report for ${date}</p>
                </div>

                <div style="margin-bottom: 30px;">
                    <h2 style="color: #334155; font-size: 18px;">🚀 Top Innovation Areas</h2>
                    ${topClusters.map((c, i) => `
                        <div style="background: #f8fafc; padding: 15px; margin-bottom: 10px; border-radius: 6px; border-left: 4px solid #6366f1;">
                            <h3 style="margin: 0 0 5px; color: #0f172a;">${i+1}. ${c.name}</h3>
                            <p style="margin: 0; color: #475569; font-size: 14px;">Rating: ${c.rating}/10 • Theme: ${c.primaryTheme}</p>
                        </div>
                    `).join('')}
                </div>

                <div style="background: #eef2ff; padding: 15px; border-radius: 6px; text-align: center;">
                    <p style="margin: 0; color: #4338ca; font-weight: 500;">
                        ${clusters.length} active innovation clusters tracked.
                    </p>
                    <a href="#" style="display: inline-block; margin-top: 10px; background: #4f46e5; color: white; text-decoration: none; padding: 8px 16px; border-radius: 4px; font-size: 14px;">Open Vision Vault</a>
                </div>
            </div>
        `;
    }

    sendTestEmail() {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Sending test email to:', this.settings.recipients);
                resolve(true);
            }, 1000);
        });
    }
}
