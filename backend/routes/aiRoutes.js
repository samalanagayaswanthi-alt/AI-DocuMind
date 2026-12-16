const { getDocuments } = require("../services/documentStore");
const express = require("express");
const generateAIResponse = require("../services/geminiService");

const router = express.Router();

// Generate an AI answer
router.post("/ask", async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || !question.trim()) {
            return res.status(400).json({
                message: "Please enter a question."
            });
        }

        const answer = await generateAIResponse(question);

        res.status(200).json({
            message: "AI response generated successfully",
            answer: answer
        });

    } catch (error) {
        console.error("AI Route Error:", error.message);

        res.status(500).json({
            message: "Failed to generate AI response",
            error: error.message
        });
    }
});

// Ask questions based on uploaded documents
router.post("/ask-document", async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || !question.trim()) {
            return res.status(400).json({
                message: "Please enter a question."
            });
        }

        const documents = getDocuments();

        if (documents.length === 0) {
            return res.status(400).json({
                message: "Please upload a document first."
            });
        }

        // Prepare document content for Gemini
        const documentContext = documents.map((doc, index) => {
            return `
Document ${index + 1}: ${doc.fileName}

Content:
${doc.text}
`;
        }).join("\n\n");

        const prompt = `
You are DocuMind AI, an intelligent document assistant.

Answer the user's question using the uploaded document content below.

Instructions:
1. Use the uploaded documents as your primary source.
2. Do not invent information that is not present in the documents.
3. If the answer is not available, clearly say:
   "I could not find this information in the uploaded documents."
4. Give clear and simple answers.
5. Mention the document name when useful.

UPLOADED DOCUMENTS:
${documentContext}

USER QUESTION:
${question}
`;

        const answer = await generateAIResponse(prompt);

        res.status(200).json({
            message: "Document-based answer generated successfully!",
            answer: answer
        });

    } catch (error) {
        console.error("Document AI Error:", error.message);

        res.status(500).json({
            message: "Failed to answer from documents.",
            error: error.message
        });
    }
});
// Summarize uploaded documents
router.post("/summarize", async (req, res) => {
    try {
        const documents = getDocuments();

        if (documents.length === 0) {
            return res.status(400).json({
                message: "Please upload a document first."
            });
        }

        // Prepare uploaded document content
        const documentContext = documents.map((doc, index) => {
            return `
Document ${index + 1}: ${doc.fileName}

Content:
${doc.text}
`;
        }).join("\n\n");

        // Prompt for Gemini
        const prompt = `
You are DocuMind AI, an intelligent document summarization assistant.

Summarize the uploaded documents in simple and clear language.

Follow this structure:

1. Main Topic:
Explain what the document is mainly about.

2. Overview:
Give a short explanation of the document.

3. Important Points:
List the most important information as bullet points.

4. Key Details:
Mention important names, dates, numbers, and facts when available.

5. Conclusion:
Give a brief final summary.

Instructions:
- Use only the information in the uploaded documents.
- Do not invent or assume information.
- Keep the summary easy to understand.
- Include separate sections for different documents.
- Do not skip important information.

UPLOADED DOCUMENTS:
${documentContext}
`;

        const summary = await generateAIResponse(prompt);

        res.status(200).json({
            message: "Document summary generated successfully!",
            summary: summary
        });

    } catch (error) {
        console.error("Summarization Error:", error.message);

        res.status(500).json({
            message: "Failed to summarize documents.",
            error: error.message
        });
    }
});
// Generate questions from uploaded documents
router.post("/generate-questions", async (req, res) => {
    try {
        const documents = getDocuments();

        if (documents.length === 0) {
            return res.status(400).json({
                message: "Please upload a document first."
            });
        }

        const documentContext = documents.map((doc, index) => {
            return `
Document ${index + 1}: ${doc.fileName}

Content:
${doc.text}
`;
        }).join("\n\n");

        const prompt = `
You are DocuMind AI, an intelligent question generation assistant.

Generate 10 useful practice questions based ONLY on the uploaded documents.

Include:
1. 5 Multiple Choice Questions with four options each.
2. 3 Short Answer Questions.
3. 2 Descriptive Questions.

Provide the correct answer for every question.

Keep the questions clear, meaningful and suitable for student practice.

Do not invent information outside the documents.

UPLOADED DOCUMENTS:
${documentContext}
`;

        const questions = await generateAIResponse(prompt);

        res.status(200).json({
            message: "Questions generated successfully!",
            questions: questions
        });

    } catch (error) {
        console.error("Question Generation Error:", error.message);

        res.status(500).json({
            message: "Failed to generate questions.",
            error: error.message
        });
    }
});


module.exports = router;
