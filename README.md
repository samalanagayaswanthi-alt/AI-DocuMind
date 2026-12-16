# DocuMind AI – Intelligent Document Analyzer

An AI-powered document analysis platform that allows users to upload documents, ask questions, generate summaries, and create practice questions using Google Gemini AI.

## Features

- User registration and login
- Google authentication
- Upload PDF, DOCX and TXT documents
- AI-powered document question answering
- Automatic document summarization
- AI-generated practice questions
- Interactive chat interface
- Help and support section

## Technologies Used

**Frontend**
- React.js
- Vite
- Tailwind CSS
- CSS
- React Markdown

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Multer
- JWT Authentication
- Bcrypt.js

**AI Integration**
- Google Gemini API

**Document Processing**
- pdf-parse
- Mammoth

## Project Structure

```text
Intelligent-Document-Analyzer/
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   └── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/samalanagayaswanthi-alt/AI-DocuMind.git
```

### 2. Backend Setup

```bash
cd AI-DocuMind/backend
npm install
```

Create a `.env` file inside the backend folder and configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_client_id
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd AI-DocuMind/frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the frontend:

```bash
npm run dev
```

## Supported Documents

- PDF (.pdf)
- Word Documents (.docx)
- Text Files (.txt)

## How It Works

1. Register or log in to DocuMind AI.
2. Upload your document.
3. Ask questions about the uploaded content.
4. Generate document summaries.
5. Generate practice questions.
6. Receive AI-powered responses.

## Future Enhancements

- Excel spreadsheet analysis
- Persistent document storage
- User-specific document management
- Advanced document analytics

## Developer

Developed as an AI-powered document analysis project using React, Node.js, MongoDB and Google Gemini AI.