/**
 * Server-side Configuration
 * Uses Node.js process.env
 */

export const serverConfig = {
    port: process.env.PORT || 3001,
    nodeEnv: process.env.NODE_ENV || 'development',

    // Integrations
    slackWebhookUrl: process.env.SLACK_WEBHOOK_URL,
    githubToken: process.env.GITHUB_TOKEN,
    githubRepo: process.env.GITHUB_REPO,
};
