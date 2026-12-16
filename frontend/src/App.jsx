import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useRef, useEffect } from "react";
import "./index.css";
import { GoogleLogin } from "@react-oauth/google";
function App() {
    // AUTHENTICATION STATES
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [userName, setUserName] = useState("");

    // APPLICATION STATES
    const [activePage, setActivePage] = useState("Dashboard");
    const [documents, setDocuments] = useState([]);
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [isThinking, setIsThinking] = useState(false);
    const [summary, setSummary] = useState("");
const [isSummarizing, setIsSummarizing] = useState(false);
const [summaryError, setSummaryError] = useState("");
const [showHelpPanel, setShowHelpPanel] = useState(false);
const [showSignup, setShowSignup] = useState(false);
const [signupName, setSignupName] = useState("");
const [signupEmail, setSignupEmail] = useState("");
const [signupPassword, setSignupPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
// QUESTION GENERATOR STATES
const [generatedQuestions, setGeneratedQuestions] = useState("");
const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
const [questionError, setQuestionError] = useState("");
    // PROFILE STATES
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [editingName, setEditingName] = useState(false);
    const [newName, setNewName] = useState("");

    // FILE INPUT REFERENCE
    const fileInput = useRef(null);
const chatMessagesRef = useRef(null);
// AUTOMATIC CHAT SCROLLING
useEffect(() => {
    if (chatMessagesRef.current) {
        chatMessagesRef.current.scrollTop =
            chatMessagesRef.current.scrollHeight;
    }
}, [messages, isThinking]);
    // LOGIN API
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email.trim(),
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Login failed");
                return;
            }

            sessionStorage.setItem("token", data.token);

            setUserName(data.user.name);
            setEmail(data.user.email);
            setIsLoggedIn(true);
            setPassword("");
            setActivePage("Dashboard");

            alert("Login successful!");

        } catch (error) {
            console.error("Login Error:", error);
            alert(
                "Cannot connect to backend. Please check your server."
            );
        }
    };

// SIGNUP API
const handleSignup = async (e) => {
    e.preventDefault();

    if (!signupName.trim() || !signupEmail.trim() || !signupPassword || !confirmPassword) {
        alert("Please fill in all fields.");
        return;
    }

    if (signupPassword.length < 6) {
        alert("Password must be at least 6 characters.");
        return;
    }

    if (signupPassword !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: signupName.trim(),
                    email: signupEmail.trim(),
                    password: signupPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Registration failed.");
            return;
        }

        alert("Account created successfully! Please log in.");

        setShowSignup(false);
        setEmail(signupEmail.trim());
        setPassword("");
        setSignupName("");
        setSignupEmail("");
        setSignupPassword("");
        setConfirmPassword("");

    } catch (error) {
        console.error("Signup Error:", error);
        alert("Cannot connect to backend. Please check your server.");
    }
};
// GOOGLE LOGIN HANDLER
const handleGoogleLogin = async (credentialResponse) => {
    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/google",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    credential: credentialResponse.credential
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Google login failed.");
            return;
        }

        sessionStorage.setItem("token", data.token);

        setUserName(data.user.name);
        setEmail(data.user.email);
        setPassword("");
        setIsLoggedIn(true);
        setActivePage("Dashboard");

        alert("Google login successful!");

    } catch (error) {
        console.error("Google Login Error:", error);
        alert("Cannot connect to backend. Please check your server.");
    }
};
    // LOGOUT
    const handleLogout = () => {
        sessionStorage.removeItem("token");

        setIsLoggedIn(false);
        setEmail("");
        setPassword("");
        setUserName("");
        setActivePage("Dashboard");
        setQuestion("");
        setMessages([]);
        setDocuments([]);
        setShowProfileMenu(false);
        setEditingName(false);

        alert("Logged out successfully!");
    };

    // CHANGE PROFILE NAME
    const handleChangeName = () => {
        if (!newName.trim()) {
            alert("Please enter a name");
            return;
        }

        setUserName(newName.trim());
        setEditingName(false);
        setShowProfileMenu(false);
        setNewName("");

        alert("Profile name updated for this session.");
    };

    // OPEN FILE PICKER
    const openFilePicker = () => {
        fileInput.current?.click();
    };

    // VALIDATE AND ADD FILES
    
// VALIDATE AND UPLOAD FILES TO BACKEND
const addDocuments = async (selectedFiles) => {
    const allowedTypes = [".pdf", ".docx", ".txt"];

    const validFiles = selectedFiles.filter((file) => {
        const extension = file.name
            .substring(file.name.lastIndexOf("."))
            .toLowerCase();

        return allowedTypes.includes(extension);
    });

    if (validFiles.length !== selectedFiles.length) {
        alert("Only PDF, DOCX and TXT files are allowed.");
    }

    if (validFiles.length === 0) return;

    if (validFiles.length > 5) {
        alert("You can upload a maximum of 5 files at a time.");
        return;
    }

    try {
        // Prepare files for backend
        const formData = new FormData();

        validFiles.forEach((file) => {
            formData.append("documents", file);
        });

        // Send files to backend
        const response = await fetch(
            "http://localhost:5000/api/documents/upload",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Document upload failed.");
        }

        // Update frontend with successfully uploaded documents
        const newDocuments = data.documents.map((doc) => {
            const originalFile = validFiles.find(
                (file) => file.name === doc.fileName
            );

            return {
                id: Date.now() + Math.random(),
                name: doc.fileName,
                size: originalFile
                    ? (originalFile.size / 1024).toFixed(2)
                    : "Unknown",
                uploadedAt: new Date().toLocaleDateString()
            };
        });

        setDocuments((previous) => [
            ...newDocuments,
            ...previous
        ]);

        alert(data.message);

    } catch (error) {
        console.error("Upload Error:", error);
        alert(error.message || "Could not upload documents.");
    }
};


    // DOCUMENT UPLOAD
    const uploadFiles = (e) => {
        const selectedFiles = Array.from(e.target.files || []);

        addDocuments(selectedFiles);

        // Allow selecting the same file again
        e.target.value = "";
    };

    // DRAG OVER
    const handleDragOver = (e) => {
        e.preventDefault();
    };

    // DRAG AND DROP
    const handleDrop = (e) => {
        e.preventDefault();

        const droppedFiles = Array.from(
            e.dataTransfer.files || []
        );

        addDocuments(droppedFiles);
    };

    // REMOVE DOCUMENT
    const removeDocument = (id) => {
        setDocuments((previous) =>
            previous.filter((document) => document.id !== id)
        );
    };

    // CHAT QUESTION
   

// CHAT QUESTION
const sendQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim() || isThinking) return;

    const userQuestion = question.trim();

    // Display user's question
    setMessages((previous) => [
        ...previous,
        {
            id: Date.now(),
            text: userQuestion,
            sender: "user"
        }
    ]);

    setQuestion("");
    setIsThinking(true);

    try {
        // Send question to backend
        const response = await fetch(
            "http://localhost:5000/api/ai/ask-document",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    question: userQuestion
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "AI response failed.");
        }

        // Display Gemini's answer
        setMessages((previous) => [
            ...previous,
            {
                id: Date.now() + 1,
                text: data.answer,
                sender: "ai"
            }
        ]);

    } catch (error) {
        console.error("Chat Error:", error);

        setMessages((previous) => [
            ...previous,
            {
                id: Date.now() + 1,
                text: error.message,
                sender: "ai"
            }
        ]);

    } finally {
        setIsThinking(false);
    }
};
// GENERATE DOCUMENT SUMMARY
const handleSummarize = async () => {
    setIsSummarizing(true);
    setSummary("");
    setSummaryError("");

    try {
        const response = await fetch(
            "http://localhost:5000/api/ai/summarize",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to generate summary."
            );
        }

        setSummary(data.summary);

    } catch (error) {
        console.error("Summarization Error:", error);
        setSummaryError(error.message);

    } finally {
        setIsSummarizing(false);
    }
};

// GENERATE PRACTICE QUESTIONS
const handleGenerateQuestions = async () => {
    setIsGeneratingQuestions(true);
    setGeneratedQuestions("");
    setQuestionError("");

    try {
        const response = await fetch(
            "http://localhost:5000/api/ai/generate-questions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to generate questions."
            );
        }

        setGeneratedQuestions(data.questions);

    } catch (error) {
        console.error("Question Generation Error:", error);
        setQuestionError(error.message);

    } finally {
        setIsGeneratingQuestions(false);
    }
};



    // SIDEBAR NAVIGATION
    const navigationItems = [
        { name: "Dashboard", icon: "⌂" },
        { name: "My Documents", icon: "▤" },
        { name: "AI Chat", icon: "✧" },
        { name: "Summarization", icon: "≡" },
        { name: "Question Generator", icon: "?" }
    ];

    // DASHBOARD
    const renderDashboard = () => (
        <>
            <div className="welcome-banner">
                <div>
                    <h1>Welcome back, {userName}!</h1>
                    <p>
                        Your intelligent document assistant is ready.
                        Upload documents and explore your content.
                    </p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Documents</h3>
                    <h2>{documents.length}</h2>
                    <p>Documents uploaded</p>
                </div>

                <div className="stat-card">
                    <h3>Questions Asked</h3>
                    <h2>{messages.length}</h2>
                    <p>Questions in this session</p>
                </div>

                <div className="stat-card">
                    <h3>AI Assistant</h3>
                    <h2>Ready</h2>
                    <p>Ask about your documents</p>
                </div>
            </div>

            <div className="content-grid">
                <div className="panel">
                    <h2>Upload Documents</h2>
                    <p>
                        Upload PDF, DOCX or TXT files to get started.
                    </p>

                    <div
                        className="drop-area"
                        onClick={openFilePicker}
                    >
                        <div className="upload-icon">↑</div>

                        <h3>Click to upload documents</h3>

                        <p>
                            PDF, DOCX and TXT files supported
                        </p>

                        <button
                            className="primary-btn"
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                openFilePicker();
                            }}
                        >
                            Choose Files
                        </button>
                    </div>

                    <input
                        type="file"
                        ref={fileInput}
                        hidden
                        multiple
                        accept=".pdf,.docx,.txt"
                        onChange={uploadFiles}
                    />
                </div>

                <div className="panel quick-panel">
                    <h2>Quick Actions</h2>

                    <button
                        className="quick-action"
                        onClick={() =>
                            setActivePage("My Documents")
                        }
                    >
                        <span>▤</span>
                        <div>
                            <h3>My Documents</h3>
                            <p>View uploaded files</p>
                        </div>
                    </button>

                    <button
                        className="quick-action"
                        onClick={() =>
                            setActivePage("AI Chat")
                        }
                    >
                        <span>✧</span>
                        <div>
                            <h3>Ask AI</h3>
                            <p>Ask questions</p>
                        </div>
                    </button>

                    <button
                        className="quick-action"
                        onClick={() =>
                            setActivePage("Summarization")
                        }
                    >
                        <span>≡</span>
                        <div>
                            <h3>Summarize</h3>
                            <p>Generate summaries</p>
                        </div>
                    </button>

                    <button
                        className="quick-action"
                        onClick={() =>
                            setActivePage("Question Generator")
                        }
                    >
                        <span>?</span>
                        <div>
                            <h3>Generate Questions</h3>
                            <p>Create practice questions</p>
                        </div>
                    </button>
                </div>
            </div>

            <div className="panel recent-panel">
                <div className="section-heading">
                    <h2>Recent Documents</h2>

                    <button
                        className="text-btn"
                        onClick={() =>
                            setActivePage("My Documents")
                        }
                    >
                        View All
                    </button>
                </div>

                {documents.length === 0 ? (
                    <p className="empty-message">
                        No documents uploaded yet.
                    </p>
                ) : (
                    <div className="document-list">
                        {documents.slice(0, 4).map((document) => (
                            <div
                                className="document-item"
                                key={document.id}
                            >
                                <div className="document-icon">
                                    ▤
                                </div>

                                <div className="document-info">
                                    <h3>{document.name}</h3>
                                    <p>{document.size} KB</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );

    // MY DOCUMENTS
    const renderDocuments = () => (
        <div className="page-panel">
            <div className="section-heading">
                <div>
                    <h1>My Documents</h1>
                    <p>Manage all your uploaded documents.</p>
                </div>

                <button
                    className="primary-btn"
                    onClick={openFilePicker}
                >
                    + Upload Documents
                </button>
            </div>

            <input
                type="file"
                ref={fileInput}
                hidden
                multiple
                accept=".pdf,.docx,.txt"
                onChange={uploadFiles}
            />

            {documents.length === 0 ? (
                <div className="empty-message">
                    <h3>No documents found</h3>
                    <p>
                        Upload your first document to get started.
                    </p>
                </div>
            ) : (
                <div className="document-list">
                    {documents.map((document) => (
                        <div
                            className="document-item"
                            key={document.id}
                        >
                            <div className="document-icon">
                                ▤
                            </div>

                            <div className="document-info">
                                <h3>{document.name}</h3>
                                <p>
                                    {document.size} KB · Uploaded{" "}
                                    {document.uploadedAt}
                                </p>
                            </div>

                            <button
                                className="delete-btn"
                                onClick={() =>
                                    removeDocument(document.id)
                                }
                            >
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    // AI CHAT
    const renderChat = () => (
        <div className="page-panel chat-panel">
            <h1>AI Document Chat</h1>

            <p>
                Upload documents and ask questions about their content.
            </p>

            <div
                className="drop-area"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={openFilePicker}
            >
                <div className="upload-icon">↑</div>

                <h3>Drag and drop your documents here</h3>

                <p>
                    Or click to browse PDF, DOCX and TXT files
                </p>

                <button
                    className="primary-btn"
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        openFilePicker();
                    }}
                >
                    Choose Files
                </button>
            </div>

            <input
                type="file"
                ref={fileInput}
                hidden
                multiple
                accept=".pdf,.docx,.txt"
                onChange={uploadFiles}
            />

            <div className="document-list">
                {documents.map((document) => (
                    <div
                        className="document-item"
                        key={document.id}
                    >
                        <div className="document-icon">
                            ▤
                        </div>

                        <div className="document-info">
                            <h3>{document.name}</h3>
                            <p>{document.size} KB</p>
                        </div>

                        <button
                            className="delete-btn"
                            onClick={() =>
                                removeDocument(document.id)
                            }
                        >
                            Remove
                        </button>
                    </div>
                ))}
            </div>

            <div className="chat-messages" ref={chatMessagesRef}>
                {messages.length === 0 && (
                    <p className="empty-message">
                        Your conversation will appear here.
                    </p>
                )}

{messages.map((message) => (
    <div
        className={`chat-message ${
            message.sender === "user"
                ? "user-message"
                : "ai-message"
        }`}
        key={message.id}
    >
        <strong>
            {message.sender === "user" ? "You" : "DocuMind AI"}
        </strong>

        {message.sender === "user" ? (
            <p>{message.text}</p>
        ) : (
            <div className="ai-chat-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.text}
                </ReactMarkdown>
            </div>
        )}
    </div>
))}

{isThinking && (
    <div className="chat-message ai-message">
        <strong>DocuMind AI</strong>
        <p>Thinking... Please wait ✨</p>
    </div>
)}
            </div>

            <form
                className="chat-form"
                onSubmit={sendQuestion}
            >
                <input
                    type="text"
                    placeholder="Ask something about your documents..."
                    value={question}
                    onChange={(e) =>
                        setQuestion(e.target.value)
                    }
                />

                <button
    className="primary-btn"
    type="submit"
    disabled={isThinking || !question.trim()}
>
    {isThinking ? "Thinking..." : "Send"}
</button>
            </form>
        </div>
    );

    // SUMMARIZATION

const renderSummarization = () => (
    <div className="page-panel">
        <h1>AI Document Summarization</h1>

        <p>
            Upload your documents and generate meaningful
            summaries using DocuMind AI.
        </p>

        <div className="panel">
            <h2>Upload Document</h2>

            <div
                className="drop-area"
                onClick={openFilePicker}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                    e.preventDefault();
                    const files = Array.from(e.dataTransfer.files);
                    uploadFiles(files);
                }}
            >
                <div className="upload-icon">↑</div>

                <h3>Drag and drop your files here</h3>

                <p>Or click below to browse your device</p>

                <p>PDF, DOCX and TXT files supported</p>

                <button
                    className="primary-btn"
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        openFilePicker();
                    }}
                >
                    Choose Files
                </button>
            </div>

            <input
                type="file"
                ref={fileInput}
                hidden
                multiple
                accept=".pdf,.docx,.txt"
                onChange={uploadFiles}
            />

            {documents.length > 0 && (
                <div className="summary-documents">
                    <h3>Uploaded Documents</h3>

                    {documents.map((doc, index) => (
                        <p key={index}>
                            📄 {doc.fileName}
                        </p>
                    ))}
                </div>
            )}

            <button
                className="primary-btn"
                type="button"
                onClick={handleSummarize}
                disabled={isSummarizing || documents.length === 0}
            >
                {isSummarizing
                    ? "Generating Summary..."
                    : "✧ Generate Summary"}
            </button>

            {isSummarizing && (
                <div className="empty-message">
                    <h3>DocuMind AI is thinking...</h3>
                    <p>Please wait while your document is analyzed.</p>
                </div>
            )}

            {summaryError && (
                <div className="empty-message">
                    <h3>Unable to Generate Summary</h3>
                    <p>{summaryError}</p>
                </div>
            )}

            {summary && (
                <div className="summary-result">
                    <h2>✧ Generated Summary</h2>
                <div className="summary-content">
    <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {summary}
    </ReactMarkdown>
</div>
                </div>
            )}
        </div>
    </div>
);



    // QUESTION GENERATOR
    

const renderQuestionGenerator = () => (
    <div className="page-panel">
        <h1>AI Question Generator</h1>

        <p>
            Upload documents and generate practice questions
            using DocuMind AI.
        </p>

        <div className="panel">
            <h2>Upload Documents</h2>

            <div
                className="drop-area"
                onClick={openFilePicker}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                    e.preventDefault();
                    const files = Array.from(e.dataTransfer.files);
                    uploadFiles(files);
                }}
            >
                <div className="upload-icon">↑</div>

                <h3>Drag and drop your files here</h3>

                <p>Or click below to browse your device</p>

                <p>PDF, DOCX and TXT files supported</p>

                <button
                    className="primary-btn"
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        openFilePicker();
                    }}
                >
                    Choose Files
                </button>
            </div>

            <input
                type="file"
                ref={fileInput}
                hidden
                multiple
                accept=".pdf,.docx,.txt"
                onChange={uploadFiles}
            />

            {documents.length > 0 && (
                <div className="summary-documents">
                    <h3>Uploaded Documents</h3>

                    {documents.map((doc, index) => (
                        <p key={index}>
                            📄 {doc.fileName}
                        </p>
                    ))}
                </div>
            )}

            <button
                className="primary-btn"
                type="button"
                onClick={handleGenerateQuestions}
                disabled={
                    isGeneratingQuestions ||
                    documents.length === 0
                }
            >
                {isGeneratingQuestions
                    ? "Generating Questions..."
                    : "✧ Generate Questions"}
            </button>

            {isGeneratingQuestions && (
                <div className="empty-message">
                    <h3>DocuMind AI is thinking...</h3>
                    <p>Preparing your practice questions.</p>
                </div>
            )}

            {questionError && (
                <div className="empty-message">
                    <h3>Unable to Generate Questions</h3>
                    <p>{questionError}</p>
                </div>
            )}

            {generatedQuestions && (
    <div className="summary-result question-paper">
        <div className="question-paper-header">
            <h2>✧ Generated Practice Questions</h2>
            <p>Prepared by DocuMind AI</p>
        </div>

        <div className="summary-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {generatedQuestions}
            </ReactMarkdown>
        </div>
    </div>
)}
        </div>
    </div>
);


    // DISPLAY SELECTED PAGE
    const renderPage = () => {
        switch (activePage) {
            case "Dashboard":
                return renderDashboard();

            case "My Documents":
                return renderDocuments();

            case "AI Chat":
                return renderChat();

            case "Summarization":
                return renderSummarization();

            case "Question Generator":
                return renderQuestionGenerator();

            default:
                return renderDashboard();
        }
    };

    // LOGIN SCREEN
    
    // LOGIN SCREEN
    if (!isLoggedIn) {
        return (
            <div className="login-container">
                <div className="login-box">
                    <div className="login-logo">
                        <span>✧</span>
                    </div>

                    <h1>DocuMind AI</h1>

                    <p className="login-subtitle">
                        Your Intelligent Document Assistant
                    </p>

                    {showSignup ? (
                        <>
                            <h2>Create Account</h2>

                            <form onSubmit={handleSignup}>
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        placeholder="Enter your full name"
                                        value={signupName}
                                        onChange={(e) =>
                                            setSignupName(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={signupEmail}
                                        onChange={(e) =>
                                            setSignupEmail(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Create Password</label>
                                    <input
                                        type="password"
                                        placeholder="Create your password"
                                        value={signupPassword}
                                        onChange={(e) =>
                                            setSignupPassword(e.target.value)
                                        }
                                        minLength={6}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Confirm Password</label>
                                    <input
                                        type="password"
                                        placeholder="Confirm your password"
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="primary-btn login-btn"
                                >
                                    Create Account
                                                                </button>
                            </form>

                            <div className="google-login">
                                <GoogleLogin
                                    onSuccess={handleGoogleLogin}
                                    onError={() => {
                                        alert("Google Login Failed. Please try again.");
                                    }}
                                />
                            </div>

                            <p className="login-footer">
                                Already have an account?{" "}
                                <span
                                    className="auth-switch"
                                    onClick={() => setShowSignup(false)}
                                >
                                    Login
                                </span>
                            </p>
                        </>
                    ) : (
                        <>
                            <form onSubmit={handleLogin}>
                                <div className="form-group">
                                    <label>Email Address</label>

                                    <input
                                        type="email"
                                        placeholder="Enter your registered email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Password</label>

                                    <input
                                        type="password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="primary-btn login-btn"
                                >
                                    Login
                                                               </button>
                            </form>

                            <div className="google-login">
                                <GoogleLogin
                                    onSuccess={handleGoogleLogin}
                                    onError={() => {
                                        alert("Google Login Failed. Please try again.");
                                    }}
                                />
                            </div>

                            <p className="login-footer">
                                Don't have an account?{" "}
                                <span
                                    className="auth-switch"
                                    onClick={() => setShowSignup(true)}
                                >
                                    Create Account / Sign Up
                                </span>
                            </p>

                            <p className="login-footer">
                                Secure document intelligence platform
                            </p>
                        </>
                    )}
                </div>
            </div>
        );
    }


    // MAIN APPLICATION
    return (
        <div className="app-layout">

            {/* SIDEBAR */}
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">✧</div>

                    <div>
                        <h2>DocuMind AI</h2>
                        <p>Smart Document Assistant</p>
                    </div>
                </div>

                <div className="sidebar-section">
                    <p className="sidebar-label">MENU</p>

                    <nav>
                        {navigationItems.map((item) => (
                            <button
                                key={item.name}
                                className={`nav-item ${
                                    activePage === item.name
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() =>
                                    setActivePage(item.name)
                                }
                            >
                                <span>{item.icon}</span>
                                {item.name}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="sidebar-bottom">
                  <div
    className="help-section"
    onClick={() => setShowHelpPanel(true)}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
            setShowHelpPanel(true);
        }
    }}
>
    <h3>Need Assistance?</h3>
    <p>We're here to help you.</p>
</div>

                    <div className="profile">
                        <div className="avatar">
                            {userName.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-info">
                            <h3>{userName}</h3>
                            <p>{email}</p>
                        </div>

                        <button
                            className="profile-menu-btn"
                            onClick={() =>
                                setShowProfileMenu(!showProfileMenu)
                            }
                        >
                            ⋮
                        </button>

                        {showProfileMenu && (
                            <div className="profile-dropdown">
                                <button
                                    onClick={() => {
                                        setNewName(userName);
                                        setEditingName(true);
                                        setShowProfileMenu(false);
                                    }}
                                >
                                    Change Name
                                </button>

                                <button onClick={handleLogout}>
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="main-area">
                <header className="topbar">
                    <div>
                        <h2>{activePage}</h2>
                        <p>Welcome to your workspace</p>
                    </div>

                    <div className="topbar-right">
                        <span className="status-indicator">
                            ● Online
                        </span>
                    </div>
                </header>

                <div className="page-content">
                    {renderPage()}

{showHelpPanel && (
    <div className="help-overlay">
        <div className="help-modal">

            <button
                className="help-close"
                onClick={() => setShowHelpPanel(false)}
            >
                ✕
            </button>

            <div className="help-modal-header">
                <span>✧</span>
                <h2>Help & Support</h2>
                <p>How can we help you today?</p>
            </div>

            <div className="help-options">

                <button onClick={() => {
                    setActivePage("My Documents");
                    setShowHelpPanel(false);
                }}>
                    📁
                    <div>
                        <h3>Document Upload</h3>
                        <p>Learn how to upload PDF, DOCX and TXT files.</p>
                    </div>
                </button>

                <button onClick={() => {
                    setActivePage("AI Chat");
                    setShowHelpPanel(false);
                }}>
                    💬
                    <div>
                        <h3>AI Chat Assistance</h3>
                        <p>Ask questions about your uploaded documents.</p>
                    </div>
                </button>

                <button onClick={() => {
                    setActivePage("Summarization");
                    setShowHelpPanel(false);
                }}>
                    📄
                    <div>
                        <h3>Summarization Help</h3>
                        <p>Generate summaries of your documents.</p>
                    </div>
                </button>

                <button onClick={() => {
                    setActivePage("Question Generator");
                    setShowHelpPanel(false);
                }}>
                    ❓
                    <div>
                        <h3>Question Generator</h3>
                        <p>Create practice questions using AI.</p>
                    </div>
                </button>

            </div>

            <p className="help-footer">
                DocuMind AI · Your Intelligent Document Assistant
            </p>

        </div>
    </div>
)}

                </div>
            </main>

            {/* CHANGE NAME MODAL */}
            {editingName && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <h2>Change Profile Name</h2>

                        <input
                            type="text"
                            placeholder="Enter your new name"
                            value={newName}
                            onChange={(e) =>
                                setNewName(e.target.value)
                            }
                        />

                        <div className="modal-actions">
                            <button
                                className="secondary-btn"
                                onClick={() =>
                                    setEditingName(false)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                className="primary-btn"
                                onClick={handleChangeName}
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
export default App;
