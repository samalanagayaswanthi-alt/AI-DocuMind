
const path = require("path");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

const extractTextFromFile = async (file) => {
    try {
        const extension = path.extname(file.originalname).toLowerCase();

        let extractedText = "";

        // Extract PDF text
        if (extension === ".pdf") {
            const parser = new PDFParse({
                data: file.buffer
            });

            try {
                const result = await parser.getText();
                extractedText = result.text;
            } finally {
                await parser.destroy();
            }
        }

        // Extract DOCX text
        else if (extension === ".docx") {
            const result = await mammoth.extractRawText({
                buffer: file.buffer
            });

            extractedText = result.value;
        }

        // Extract TXT text
        else if (extension === ".txt") {
            extractedText = file.buffer.toString("utf-8");
        }

        else {
            throw new Error("Unsupported file type. Upload PDF, DOCX or TXT.");
        }

        return extractedText.trim();

    } catch (error) {
        console.error("Document Extraction Error:", error.message);
        throw error;
    }
};

module.exports = extractTextFromFile;
