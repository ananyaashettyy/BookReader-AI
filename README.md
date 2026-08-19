# 📚 BookReader AI

> **Read. Listen. Ask. Understand.**

**BookReader AI** is an AI-powered, multilingual conversational PDF book reader that transforms uploaded books into interactive, voice-enabled reading experiences.

Instead of functioning as a conventional PDF viewer, BookReader AI combines **PDF processing, AI-powered book understanding, RAG, multilingual translation, speech recognition, text-to-speech, synchronized reading, bookmarks, notes, summaries, and persistent reading progress** into a single platform.

---

## 📌 Table of Contents

* [Project Overview](#-project-overview)
* [Core Features](#-core-features)
* [Application Flow](#-application-flow)
* [Architecture](#-architecture)
* [Technology Stack](#-technology-stack)
* [Project Structure](#-project-structure)
* [Installation & Setup](#-installation--setup)
* [Environment Variables](#-environment-variables)
* [Running the Application](#-running-the-application)
* [API Documentation](#-api-documentation)
* [Testing](#-testing)
* [Security](#-security)
* [Example Usage](#-example-usage)
* [Future Enhancements](#-future-enhancements)
* [Portfolio Description](#-portfolio-description)
* [Resume Description](#-resume-description)
* [Project Highlights](#-project-highlights)
* [Project Vision](#-project-vision)

---

# 📌 Project Overview

BookReader AI allows users to upload a PDF book and interact with it as if they were using a personal AI reading assistant.

The platform is designed to bridge the gap between:

**📕 Physical Book + 📖 PDF Reader + 🔊 Audiobook + 🤖 AI Assistant**

### BookReader AI can:

* 📕 Upload and process PDF books
* 🖼️ Automatically detect and extract book covers
* 📖 Display actual PDF pages
* ◀️ Navigate between pages
* ✨ Animate page transitions
* 🔊 Read books continuously using text-to-speech
* 🟡 Highlight the sentence currently being read
* 🎙️ Understand natural voice commands
* 🧠 Answer questions about the uploaded book
* 📝 Generate contextual summaries
* 🌍 Translate book content
* 🗣️ Support multilingual reading and interaction
* 🔖 Create bookmarks
* 📝 Add personal notes
* 💾 Save reading progress
* ▶️ Resume from the exact previous reading location
* 🛡️ Provide spoiler-aware answers
* 📚 Detect chapters, parts, and sections
* 📊 Track reading statistics

---

# ✨ Core Features

## 1. 📕 PDF Upload

Users can upload PDF books through the web interface.

```text
Upload PDF
    ↓
Validate File
    ↓
Process Book
    ↓
Extract Text
    ↓
Detect Structure
    ↓
Detect Cover
    ↓
Index Book
    ↓
Create Searchable Book
```

The system validates the uploaded file before processing it.

---

## 2. 📕 Automatic Book Cover Detection

BookReader AI examines the first several pages of a PDF to identify a suitable book cover.

```text
PDF
 ↓
Inspect First Pages
 ↓
Find Images
 ↓
Analyze Dimensions
 ↓
Identify Portrait/Cover-Like Image
 ↓
Extract Cover
 ↓
Display in Library
```

If the PDF does not contain an embedded cover image, candidate pages can be rendered and analyzed to identify the most suitable cover.

The extracted cover is displayed in the book library.

---

## 3. 📚 Book Library

The library displays uploaded books using their extracted covers.

Example:

```text
┌──────────────────────────┐
│                          │
│       BOOK COVER         │
│                          │
└──────────────────────────┘

The Great Gatsby

72% Complete

[ Open Book ]
```

Users can select a book and continue reading from their previous location.

---

## 4. 📖 Interactive PDF Reader

BookReader AI displays the actual PDF pages.

Supported reader functionality includes:

* Single-page view
* Two-page/book view
* Page number display
* Previous/next page navigation
* Page thumbnails
* Direct page navigation
* Click-to-read
* Reading position tracking
* Text synchronization

Example:

```text
        ◀

    ┌───────────────┐
    │               │
    │    PAGE 73    │
    │               │
    └───────────────┘

                ▶

         Page 73 / 180
```

---

## 5. ✨ Animated Page Turning

Page navigation can include animated transitions to create a more realistic digital-book experience.

```text
Page 73
   ↓
Page Turn Animation
   ↓
Page 74
```

---

## 6. 🔊 Continuous AI Reading

BookReader AI can continuously narrate book content without requiring the user to manually start every paragraph.

```text
Sentence
   ↓
Sentence
   ↓
Paragraph
   ↓
Next Paragraph
   ↓
Next Page
   ↓
Next Chapter
```

Reading continues until the user pauses or reaches the end of the selected section.

---

## 7. 🟡 Sentence-Level Highlighting

While text-to-speech is active, the sentence currently being spoken is highlighted.

Example:

```text
John walked into the room.

🟡 He looked around.

Nobody was there.
```

The highlight moves as narration progresses.

The synchronization pipeline is:

```text
PDF
 ↓
Extracted Text
 ↓
Sentence
 ↓
Voice
```

---

## 8. 🔄 Automatic Page Synchronization

BookReader AI associates extracted text with its original PDF page.

Example:

```text
Page 73
 ├── Paragraph 1
 │    ├── Sentence 1
 │    ├── Sentence 2
 │    └── Sentence 3
 │
 └── Paragraph 2
      ├── Sentence 1
      └── Sentence 2
```

When narration reaches the end of a page:

```text
Page 73
 ↓
Finish Narration
 ↓
Page-Turn Animation
 ↓
Page 74
 ↓
Continue Narration
```

---

# 🎙️ Voice Assistant

Users can control the reader using natural-language voice commands.

Examples:

```text
"BookReader, start reading."

"BookReader, pause."

"BookReader, continue."

"BookReader, next page."

"BookReader, previous page."

"BookReader, go to page 50."

"BookReader, start from here."

"BookReader, repeat that."

"BookReader, slow down."

"BookReader, read this page."

"BookReader, summarize this."

"BookReader, explain this."
```

---

# 🧠 Voice Intent Recognition

Voice commands are converted into structured intents.

Example:

```text
User:
"BookReader, go to page 50."

        ↓

Speech Recognition

        ↓

Intent Detection

        ↓

{
  "intent": "GO_TO_PAGE",
  "page": 50
}

        ↓

Reader navigates to Page 50
```

### Supported Intent Types

```text
START_READING
PAUSE
RESUME
NEXT_PAGE
PREVIOUS_PAGE
GO_TO_PAGE
REPEAT
SLOW_DOWN
SPEED_UP
READ_PAGE
BOOKMARK
SUMMARY
ASK_BOOK
TRANSLATE
EXPLAIN
```

---

# 🌍 Multilingual Support

BookReader AI is designed to support multilingual reading and interaction.

Supported/configurable languages can include:

* English
* Kannada
* Hindi
* Telugu
* Tamil
* Malayalam
* Japanese
* French
* Spanish

Example:

```text
English Book
     ↓
Select Kannada
     ↓
Translate Content
     ↓
Kannada TTS
     ↓
🔊 Kannada Narration
```

---

# 🗣️ Voice and Accent Selection

Depending on the browser, operating system, or configured speech provider, users can select available voices.

Example:

```text
Language: English
Voice:    Indian English
Speed:    0.9×
Volume:   80%
```

Users can configure:

* Language
* Voice
* Speaking speed
* Volume

---

# 🧠 AI Book Question Answering

Users can ask questions about the uploaded book.

Examples:

```text
"Who is the main character?"

"What happened in this chapter?"

"Why did the character leave?"

"Who is this person?"

"What happened previously?"

"Explain this scene."
```

The AI retrieves relevant content from the uploaded book before generating an answer.

---

# 🔎 RAG-Based Book Understanding

BookReader AI can use **Retrieval-Augmented Generation (RAG)** to ground AI responses in the uploaded book.

### Processing Pipeline

```text
PDF
 ↓
Text Extraction
 ↓
Text Cleaning
 ↓
Chunking
 ↓
Embeddings
 ↓
Vector Search
 ↓
Relevant Book Content
 ↓
LLM
 ↓
Contextual Answer
```

This allows the AI to answer questions using the contents of the uploaded book rather than relying only on general model knowledge.

---

# 🛡️ Spoiler Protection

BookReader AI can restrict AI responses according to the user's current reading position.

Example:

```text
Current Position:
Chapter 4

User:
"What happens at the end of the book?"
```

Instead of revealing future events:

```text
Spoiler protection is enabled.

I can answer questions based on the content
you've reached so far.
```

This provides a safer experience for users reading books for the first time.

---

# 📚 Chapter and Part Detection

The processing pipeline can analyze the structure of a book.

Example:

```text
Book
│
├── Part 1
│   ├── Chapter 1
│   ├── Chapter 2
│   └── Chapter 3
│
├── Part 2
│   ├── Chapter 4
│   └── Chapter 5
│
└── Part 3
    └── Chapter 6
```

Users can request:

```text
"Start Part 2."

"Go to Chapter 5."
```

---

# 🎉 End-of-Part Interaction

After completing a part, BookReader AI can provide contextual options.

```text
Part 1 Complete 🎉

Would you like me to:

[ 🧠 Give me a summary ]

[ ▶ Move to Part 2 ]
```

The user can also respond using voice:

```text
"Summary."

"Move to the next part."
```

---

# 🧠 AI Summaries

BookReader AI can generate summaries at different levels.

Supported summary types include:

* Current page summary
* Current section summary
* Chapter summary
* Part summary
* Story-so-far summary

Example:

```text
"BookReader, summarize what I've read so far."
```

Summaries can respect the current reading position and spoiler-protection settings.

---

# 🌍 Translation

Users can translate selected text or current book content.

Example:

```text
English:

John suddenly realized that something was wrong.

                ↓

Kannada:

ಜಾನ್‌ಗೆ ಏನೋ ತಪ್ಪಾಗಿದೆ ಎಂಬುದು ಇದ್ದಕ್ಕಿದ್ದಂತೆ ಅರಿವಾಯಿತು.
```

---

# 💡 Explain Selected Text

Users can select a sentence or passage and access contextual actions.

```text
┌─────────────────────────────────────┐
│ 🔊 Read  🧠 Explain  🌍 Translate  │
│ 🔖 Bookmark                         │
└─────────────────────────────────────┘
```

Example:

```text
Selected:

"He finally understood the truth."
```

AI explanation:

```text
This means that the character finally
realized what had actually happened.
```

---

# 🔖 Bookmarks

Users can bookmark specific locations in a book.

A bookmark can contain:

```text
Book
Part
Chapter
Page
Paragraph
Sentence
Selected Text
```

Example:

```text
🔖 Bookmark

The Great Gatsby
Chapter 4
Page 73

"He suddenly realized..."
```

---

# 📝 Notes

Users can add personal notes to specific reading locations.

Example:

```text
Page 73

📝 Important character introduction.
```

Notes can also be created using voice commands:

```text
"BookReader, add a note here:
important character introduction."
```

---

# 💾 Reading Progress

BookReader AI stores the user's reading position.

Example:

```text
Book:     The Great Gatsby
Progress: 72%
Part:     3
Chapter:  4
Page:     73
Sentence: 2
```

---

# ▶️ Resume Reading

When a user returns to a previously opened book:

```text
📚 Welcome Back

You stopped at:

Chapter 4
Page 73
Sentence 2

[ ▶ Continue Reading ]
```

The application restores the previous reading location.

---

# 📊 Reading Statistics

BookReader AI can track reading activity.

Possible statistics include:

* Books read
* Pages read
* Reading time
* Words read
* Parts completed
* Overall reading progress

Example:

```text
📊 Reading Statistics

Books Read       5
Pages Read       642
Reading Time     18h 32m
Words Read       145,820
```

---

# 📖 Reader Modes

BookReader AI supports multiple reading layouts.

## Single Page

```text
┌───────────────┐
│               │
│    PDF PAGE   │
│               │
└───────────────┘
```

## Two-Page Book View

```text
┌───────────────┬───────────────┐
│    PAGE 72    │    PAGE 73    │
│               │               │
└───────────────┴───────────────┘
```

## Split Reader

```text
┌────────────────┬────────────────┐
│                │                │
│    PDF PAGE    │      TEXT      │
│                │   🟡 Highlight │
│                │                │
└────────────────┴────────────────┘
```

---

# 🏗️ Architecture

```text
                    ┌──────────────────────┐
                    │      React.js        │
                    │       Frontend       │
                    └──────────┬───────────┘
                               │
                           REST API
                               │
                    ┌──────────▼───────────┐
                    │       FastAPI        │
                    │        Backend       │
                    └──────────┬───────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
   PDF Processing          AI / RAG            Voice Engine
          │                    │                    │
          ▼                    ▼                    ▼
       PyMuPDF             Embeddings              STT
       Pillow              Vector Search            │
       PDF.js                    │                 ▼
          │                      ▼                 TTS
          ▼                     LLM
     Book Text
          │
          └────────────────────┬───────────────────
                               ▼
                            MySQL
```

---

# 🛠️ Technology Stack

## Frontend

* React.js
* Vite
* JavaScript
* HTML5
* CSS3
* React-PDF / PDF.js

## Backend

* Python
* FastAPI
* REST APIs
* Uvicorn

## Database

* MySQL
* SQLAlchemy
* PyMySQL

## PDF Processing

* PyMuPDF
* Pillow
* PDF.js

## AI

* Large Language Models (LLMs)
* Retrieval-Augmented Generation (RAG)
* Embeddings
* Semantic Search
* Prompt Engineering

## Voice

* Speech Recognition
* Text-to-Speech
* Browser Speech APIs
* Configurable speech services

## Development Tools

* Git
* GitHub
* VS Code
* Postman
* npm
* Python Virtual Environment

---

# 📁 Project Structure

```text
BookReader/
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── BookLibrary.jsx
│   │   │   ├── BookCard.jsx
│   │   │   ├── BookPageReader.jsx
│   │   │   ├── SynchronizedReader.jsx
│   │   │   ├── ReaderControls.jsx
│   │   │   ├── VoiceAssistant.jsx
│   │   │   ├── Bookmarks.jsx
│   │   │   ├── ReadingStats.jsx
│   │   │   ├── SummaryPanel.jsx
│   │   │   └── LanguageSelector.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Library.jsx
│   │   │   ├── Reader.jsx
│   │   │   └── Settings.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── speech.js
│   │   │   └── reader.js
│   │   │
│   │   ├── config/
│   │   │   └── languages.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── .env
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── books.py
│   │   │   ├── reader.py
│   │   │   ├── progress.py
│   │   │   ├── bookmarks.py
│   │   │   ├── voice.py
│   │   │   └── ai.py
│   │   │
│   │   ├── services/
│   │   │   ├── pdf_processor.py
│   │   │   ├── cover_extractor.py
│   │   │   ├── text_processor.py
│   │   │   ├── embedding_service.py
│   │   │   ├── rag_service.py
│   │   │   ├── llm_service.py
│   │   │   ├── translation_service.py
│   │   │   └── language_detection.py
│   │   │
│   │   ├── models/
│   │   │   ├── book.py
│   │   │   ├── progress.py
│   │   │   ├── bookmark.py
│   │   │   └── memory.py
│   │   │
│   │   ├── database/
│   │   │   └── connection.py
│   │   │
│   │   └── main.py
│   │
│   ├── uploads/
│   ├── requirements.txt
│   ├── .env
│   └── .env.example
│
├── database/
│   └── schema.sql
│
├── .gitignore
├── README.md
└── LICENSE
```

---

# ⚙️ Installation & Setup

## Prerequisites

Install the following:

* Python 3.10+
* Node.js 18+
* npm
* MySQL
* Git

> **AWS and Azure are not required for local development.**

---

## 1. Clone the Repository

```bash
git clone https://github.com/your-username/bookreader-ai.git
cd bookreader-ai
```

---

# 2. Backend Setup

Open a terminal and navigate to the backend:

```bash
cd backend
```

Create a Python virtual environment.

### Windows

```bash
python -m venv venv
venv\Scripts\activate
```

### macOS/Linux

```bash
python3 -m venv venv
source venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

---

# 3. Backend Environment Variables

Create:

```text
backend/.env
```

Example:

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/bookreader
SECRET_KEY=your_secret_key
LLM_API_KEY=your_api_key
```

### Important

Never commit `.env` files or API keys to GitHub.

---

# 4. MySQL Database Setup

Start MySQL and create the database:

```sql
CREATE DATABASE bookreader;
```

If the project contains a database schema, run:

```bash
mysql -u root -p bookreader < database/schema.sql
```

Alternatively, execute `database/schema.sql` using MySQL Workbench.

---

# 5. Start the FastAPI Backend

From the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

---

# 6. Frontend Setup

Open a second terminal.

From the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create:

```text
frontend/.env
```

Add:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

# ▶️ Running the Complete Application

Two terminals are required during local development.

### Terminal 1 — Backend

```bash
cd BookReader/backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

### Terminal 2 — Frontend

```bash
cd BookReader/frontend
npm run dev
```

Then open:

```text
http://localhost:5173
```

---

# 🔐 Environment Variables

### Backend

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/bookreader
SECRET_KEY=your_secret_key
LLM_API_KEY=your_api_key
```

### Frontend

```env
VITE_API_URL=http://127.0.0.1:8000
```

For production deployments, configure environment variables through the hosting platform instead of committing secrets to the repository.

---

# 🔄 Complete Application Flow

```text
                         USER
                           │
                           ▼
                       Upload PDF
                           │
                           ▼
                    FastAPI Backend
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    Cover Extraction   Text Extraction   Structure Detection
          │                │                │
          └────────────────┼────────────────┘
                           ▼
                     Book Processing
                           │
                           ▼
                    Book Stored/Indexed
                           │
                           ▼
                    React PDF Reader
                           │
             ┌─────────────┼─────────────┐
             ▼             ▼             ▼
           PDF           Text          Voice
             │             │             │
             └─────────────┼─────────────┘
                           ▼
                     AI BookReader
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
         RAG            Summary        Translation
          │                │                │
          └────────────────┼────────────────┘
                           ▼
                          LLM
                           │
                           ▼
                         Answer
                           │
                           ▼
                          TTS
                           │
                           ▼
                    🔊 Voice Output
```

---

# 🧪 Testing

## Backend

Open:

```text
http://127.0.0.1:8000/docs
```

Test the health endpoint:

```http
GET /api/health
```

Expected response:

```json
{
  "status": "ok"
}
```

## Frontend

Open:

```text
http://localhost:5173
```

Test the following functionality:

* PDF upload
* PDF validation
* Cover extraction
* Book library
* Book opening
* Page navigation
* Page animation
* Text extraction
* Continuous reading
* Sentence highlighting
* Pause/resume
* Voice commands
* Page commands
* AI questions
* Summaries
* Translation
* Bookmarks
* Notes
* Progress saving
* Resume reading
* Multilingual interaction

---

# 🔐 Security

BookReader AI should follow secure application practices.

### File Security

* Validate PDF uploads
* Restrict accepted file types
* Limit upload size
* Sanitize uploaded filenames
* Prevent unauthorized file access

### API Security

* Validate API requests
* Protect backend endpoints
* Use authentication for multi-user deployments
* Apply authorization to user-specific resources

### Secret Management

* Store API keys in `.env`
* Never expose backend secrets to React
* Never commit credentials to GitHub

Recommended `.gitignore` entries:

```gitignore
.env
.env.*
venv/
node_modules/
__pycache__/
uploads/
*.pyc
```

---

# 🧪 Example Usage

## Step 1 — Upload

```text
Upload → book.pdf
```

## Step 2 — Process

```text
✓ PDF validated
✓ Cover detected
✓ Text extracted
✓ Parts detected
✓ Chapters detected
✓ Book indexed
```

## Step 3 — Open

```text
📕 Click Book Cover
        ↓
📖 Open Book
```

## Step 4 — Read

```text
"BookReader, start from here."
```

The reader provides:

```text
PDF Page
   +
Current Text
   +
🟡 Sentence Highlight
   +
🔊 Voice Narration
```

## Step 5 — Navigate

```text
"BookReader, next page."
```

Then:

```text
✨ Page Animation
        ↓
     Page 74
        ↓
Continue Reading
```

## Step 6 — Ask

```text
"Who is the main character?"
```

Processing:

```text
User Question
      ↓
Retrieve Relevant Book Content
      ↓
RAG
      ↓
LLM
      ↓
Contextual Answer
      ↓
Optional TTS
```

## Step 7 — Finish a Part

```text
Part 1 Complete

[ Summary ]

[ Next Part ]
```

---

# 📈 Future Enhancements

Planned or potential enhancements include:

* OCR for scanned books
* EPUB support
* DOCX support
* Offline/local LLM support
* Character relationship graphs
* Automatic character profiles
* Image understanding
* Book illustration recognition
* Emotion-aware narration
* Multiple narrator voices
* Mobile application
* Cloud synchronization
* Reading streaks
* Advanced accessibility
* Dyslexia-friendly reading mode
* AI-generated book illustrations
* Automatic audiobook chapter generation

---

# 💼 Portfolio Description

### BookReader AI — AI-Powered Multilingual Conversational PDF Reader

BookReader AI is a full-stack intelligent reading platform that transforms PDF books into interactive digital reading experiences. It combines PDF processing, AI-powered book understanding, RAG-based question answering, multilingual translation, speech recognition, text-to-speech, synchronized sentence highlighting, animated page navigation, bookmarks, summaries, and persistent reading progress.

### Tech Stack

```text
React.js
Python
FastAPI
MySQL
PyMuPDF
PDF.js
RAG
LLMs
Embeddings
Semantic Search
Speech Recognition
Text-to-Speech
REST APIs
```

---

# 📄 Resume Description

### BookReader AI — AI-Powered Multilingual Conversational PDF Reader

**Technologies:** React.js, Python, FastAPI, MySQL, RAG, LLMs, PyMuPDF, PDF.js, Speech AI

* Developed an AI-powered PDF reading assistant supporting continuous audiobook-style narration, multilingual interaction, and natural-language voice commands.
* Implemented RAG-based contextual question answering, spoiler-aware retrieval, summaries, translation, and book-specific conversational understanding.
* Built an interactive PDF reader with automatic cover extraction, page navigation, sentence-level highlighting, synchronized text-to-speech, bookmarks, and persistent reading progress.
* Designed a full-stack architecture integrating React.js, FastAPI, MySQL, PDF processing, semantic search, embeddings, and speech technologies.

---

# 🌟 Project Highlights

| Feature                   | Status |
| ------------------------- | :----: |
| PDF Upload                |    ✅   |
| Automatic Cover Detection |    ✅   |
| Actual PDF Reader         |    ✅   |
| Page Navigation           |    ✅   |
| Page Animation            |    ✅   |
| Single/Double Page View   |    ✅   |
| Continuous Reading        |    ✅   |
| Text-to-Speech            |    ✅   |
| Sentence Highlighting     |    ✅   |
| Voice Commands            |    ✅   |
| Multilingual Support      |    ✅   |
| Translation               |    ✅   |
| AI Q&A                    |    ✅   |
| RAG                       |    ✅   |
| Spoiler Protection        |    ✅   |
| Chapter/Part Detection    |    ✅   |
| AI Summaries              |    ✅   |
| Bookmarks                 |    ✅   |
| Notes                     |    ✅   |
| Reading Progress          |    ✅   |
| Resume Reading            |    ✅   |
| Reading Statistics        |    ✅   |
| AWS Required              |    ❌   |
| Azure Required            |    ❌   |

> **Note:** Feature status should be updated as individual features are implemented and tested in the application.

---

# 🏆 Project Vision

BookReader AI is designed to bridge the gap between a traditional physical book, PDF reader, audiobook, and AI assistant.

```text
                    📕 BOOK
                       │
                       ▼
              ┌─────────────────┐
              │  BookReader AI  │
              └────────┬────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
         📖           🔊           🤖
        READ         LISTEN        ASK
          │            │            │
          └────────────┼────────────┘
                       ▼
                      🌍
                    LEARN
                       │
                       ▼
                      📚
                  UNDERSTAND
```

## 🚀 BookReader AI

> **Your book doesn't just sit on the screen.
> It reads, listens, understands, and talks with you.**

---

## 📜 License

This project is licensed under the terms specified in the [`LICENSE`](LICENSE) file.

---

## 👩‍💻 Author

**Ananya R Shetty**

Full-Stack Developer | AI & Cloud Enthusiast

---
