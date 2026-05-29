import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';

export const server = {
    submitFeedback: defineAction({
        accept: 'form',
        input: z.object({
            summary: z.string().min(1, "Summary is required"),
            details: z.string().min(1, "Details are required"),
            email: z.string().email("Invalid email address").optional().or(z.literal('')),
            reportType: z.enum(['bug', 'reference_error']),
            'cf-turnstile-response': z.string().min(1, "Turnstile verification failed"),
        }),
        handler: async (input, context) => {
            const { env } = context.locals;

            // Verify Turnstile
            const turnstileData = new FormData();
            turnstileData.append("response", input['cf-turnstile-response']);
            turnstileData.append("secret", env.TURNSTILE_SECRET_KEY);
            turnstileData.append("remoteip", context.request.headers.get("CF-Connecting-IP") ?? '');

            const turnstileResult = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
                body: turnstileData,
                method: "POST",
            });

            const outcome = await turnstileResult.json() as { success: boolean };
            if (!outcome.success) {
                throw new Error("Turnstile verification failed");
            }

            // Create GitHub Issue
            const repoOwner = 'tylermercer';
            const repoName = 'scriptures-of-the-chosen';
            const githubToken = env.GITHUB_FEEDBACK_TOKEN;

            const issueTitle = `[Feedback: ${input.reportType}] ${input.summary}`;
            const issueBody = `
**Report Type:** ${input.reportType === 'bug' ? 'Bug in functionality' : 'Error in references'}
**Summary:** ${input.summary}
**Details:**
${input.details}

**Contact Email:** ${input.email || 'Not provided'}
            `.trim();

            const githubResponse = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/issues`, {
                method: 'POST',
                headers: {
                    'Authorization': `token ${githubToken}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'User-Agent': 'Astro-Feedback-Action'
                },
                body: JSON.stringify({
                    title: issueTitle,
                    body: issueBody,
                    labels: ['jules']
                })
            });

            if (!githubResponse.ok) {
                const errorData = await githubResponse.json();
                console.error("GitHub API error:", errorData);
                throw new Error("Failed to create GitHub issue");
            }

            return { success: true };
        }
    })
}
