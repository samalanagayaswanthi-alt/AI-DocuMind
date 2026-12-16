
const generateAIResponse = async (prompt) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("Gemini API key is missing in .env");
        }

        // Load Google's Gemini SDK
        const { GoogleGenAI } = await import("@google/genai");

        // Connect to Gemini
        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        // Generate an AI response
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        return response.text;

    } catch (error) {
        console.error("Gemini Error:", error.message);
        throw error;
    }
};

module.exports = generateAIResponse;
