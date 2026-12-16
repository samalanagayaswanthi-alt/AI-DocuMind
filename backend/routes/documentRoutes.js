const { saveDocuments } = require("../services/documentStore");
const express = require("express");
const multer = require("multer");
const extractTextFromFile = require("../services/documentService");

const router = express.Router();

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Allow only PDF, DOCX and TXT files
const fileFilter = (req, file, cb) => {
    const allowedExtensions = [".pdf", ".docx", ".txt"];
    const extension = require("path")
        .extname(file.originalname)
        .toLowerCase();

    if (allowedExtensions.includes(extension)) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF, DOCX and TXT files are allowed."));
    }
};

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 5
    }
});

// Upload multiple documents
router.post("/upload", upload.array("documents", 5), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                message: "Please upload at least one document."
            });
        }

        const documents = [];

        for (const file of req.files) {
            const extractedText = await extractTextFromFile(file);

            if (!extractedText) {
                return res.status(400).json({
                    message: `No readable text found in ${file.originalname}.`
                });
            }

            documents.push({
    fileName: file.originalname,
    fileType: file.mimetype,
    textLength: extractedText.length,
    preview: extractedText.substring(0, 300),
    text: extractedText
});
saveDocuments(documents);
        }

        res.status(200).json({
            message: "Documents uploaded and text extracted successfully!",
            totalDocuments: documents.length,
            documents: documents
        });

    } catch (error) {
        console.error("Document Upload Error:", error.message);

        res.status(500).json({
            message: "Document upload failed.",
            error: error.message
        });
    }
});

module.exports = router;
