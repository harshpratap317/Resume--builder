import { generateAIInsights } from "@/actions/dashboard";
import { db } from "../prisma";
import { inngest } from "./client";




export const generateIndustryInsights = inngest.createFunction(
    { name: "Generate Industry Insights" },
    { cron: "0 0 * * 0" }, // Run every Sunday at midnight
    async ({ event, step }) => {
        const industries = await step.run("Fetch industries", async () => {
            return await db.industryInsight.findMany({
                select: { industry: true },
            });
        });


        for (const { industry } of industries) {
            // One failing industry must not stop the others
            try {
                const insights = await step.run(`Generate ${industry} insights`, () =>
                    generateAIInsights(industry)
                );

                await step.run(`Update ${industry} insights`, async () => {
                    await db.industryInsight.update({
                        where: { industry },
                        data: {
                            ...insights,
                            lastUpdated: new Date(),
                            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                        },
                    });
                });
            } catch (error) {
                console.error(`Failed to refresh insights for ${industry}:`, error.message);
            }
        }
    }
);
