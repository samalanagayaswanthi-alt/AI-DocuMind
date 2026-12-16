
let uploadedDocuments = [];

const saveDocuments = (documents) => {
    // Replace previous documents with the latest upload batch
    uploadedDocuments = [...documents];
};

const getDocuments = () => {
    return uploadedDocuments;
};

const clearDocuments = () => {
    uploadedDocuments = [];
};

module.exports = {
    saveDocuments,
    getDocuments,
    clearDocuments
};
