import { GoogleGenAI } from "@google/genai";
import { ProjectStats, Issue, Task, Material } from "../types";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key not found");
    return new GoogleGenAI({ apiKey });
}

export const generateExecutiveSummary = async (
    stats: ProjectStats,
    issues: Issue[],
    tasks: Task[]
): Promise<string> => {
    try {
        const ai = getClient();
        const model = "gemini-2.5-flash";

        // Filter for open high priority issues
        const criticalIssues = issues.filter(i => i.priority === 'HIGH' && i.status === 'OPEN');
        const blockedTasks = tasks.filter(t => t.status === 'BLOCKED');

        const prompt = `
            Act as a Senior Construction Project Manager. 
            Analyze the following project data and generate a concise Executive Summary for the "Project Dossier".
            
            Financials:
            - Budget: ${stats.budget}
            - Spent: ${stats.spent}
            - CPI: ${stats.cpi} (Cost Performance Index)
            - SPI: ${stats.spi} (Schedule Performance Index)

            Risks:
            - Critical Issues Open: ${criticalIssues.length}
            - Blocked Tasks: ${blockedTasks.length}

            Instructions:
            1. Provide a status overview (On Track / At Risk).
            2. specific financial health analysis.
            3. Highlight top risks based on the issues.
            4. Recommend 2 specific actions for the Business Owner.
            5. Format in Markdown. Keep it professional and direct.
        `;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
        });

        return response.text || "Unable to generate summary.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "AI Analysis Service Unavailable. Please check API Key configuration.";
    }
};

export const analyzeIssuePhoto = async (base64Image: string, userNotes: string): Promise<string> => {
    try {
        const ai = getClient();
        const model = "gemini-2.5-flash";

        const prompt = `
            Analyze this construction site photo. 
            User Notes: "${userNotes}"
            
            1. Identify the likely construction defect or safety hazard.
            2. Suggest a severity level (Low, Medium, High).
            3. Propose a standard remediation method.
            
            Keep the response brief and suitable for a mobile screen.
        `;

        // Strip the data:image/png;base64 prefix if present
        const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

        const response = await ai.models.generateContent({
            model,
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
                    { text: prompt }
                ]
            }
        });

        return response.text || "Analysis failed.";

    } catch (error) {
        console.error("Gemini Vision Error:", error);
        return "Could not analyze image.";
    }
};

export const askProjectAI = async (
    query: string,
    context: {
        stats: ProjectStats;
        issues: Issue[];
        tasks: Task[];
        inventory: Material[];
    }
): Promise<string> => {
    try {
        const ai = getClient();
        const model = "gemini-2.5-flash";

        const contextString = `
            Project Context:
            - Budget: ₹${context.stats.budget}, Spent: ₹${context.stats.spent}
            - CPI: ${context.stats.cpi}, SPI: ${context.stats.spi}
            - Open Issues: ${context.issues.length} (High Priority: ${context.issues.filter(i => i.priority === 'HIGH').length})
            - Active Tasks: ${context.tasks.filter(t => t.status === 'IN_PROGRESS').length}
            - Blocked Tasks: ${context.tasks.filter(t => t.status === 'BLOCKED').map(t => t.title).join(', ')}
            - Inventory Items: ${context.inventory.length}
            - Low Stock Items: ${context.inventory.filter(i => i.currentStock < i.reorderLevel).map(i => i.name).join(', ')}
        `;

        const prompt = `
            You are "Smilder's AI", an intelligent assistant for Smilder's Corporation construction platform.
            
            ${contextString}

            User Question: "${query}"

            Answer the user's question based strictly on the context provided.
            If the answer isn't in the context, give a general helpful response about construction management best practices.
            Keep it concise, friendly, and professional.
            Use Markdown formatting for lists or emphasis.
        `;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
        });

        return response.text || "I couldn't process that request.";
    } catch (error) {
        console.error("Gemini Chat Error:", error);
        return "I'm having trouble connecting to the AI service right now. Please check your internet connection.";
    }
};