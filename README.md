📚 BookReader AI — Full README

> Read. Listen. Ask. Understand.
An AI-powered multilingual conversational PDF book reader that transforms uploaded books into interactive, voice-enabled reading experiences.




---

📌 Project Overview

BookReader AI is a full-stack application that allows users to upload a PDF book and interact with it as if they were using a personal AI reading assistant.

Instead of simply displaying a PDF, BookReader AI can:

📕 Automatically detect and extract the book cover

📖 Display the actual PDF pages

◀️ Navigate between pages

✨ Animate page transitions

🔊 Read the book continuously using text-to-speech

🟡 Highlight the sentence currently being read

🎙️ Understand natural voice commands

🧠 Answer questions about the book

📝 Generate summaries

🌍 Translate book content

🗣️ Support multilingual reading and interaction

🔖 Create bookmarks

📝 Add notes

💾 Save reading progress

▶️ Resume from the exact location where the user stopped

🛡️ Provide spoiler-aware answers

📚 Understand chapters, parts, and story sections


The goal is to create a conversational digital book, rather than a conventional PDF viewer.


---

✨ Core Features

📕 1. PDF Upload

Users can upload a PDF book through the web interface.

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
Create Searchable Book

The system validates the uploaded file before processing it.


---

📕 2. Automatic Book Cover Detection

BookReader automatically examines the first several pages of the PDF and searches for a suitable cover image.

PDF
 ↓
Inspect first 20 pages
 ↓
Find images
 ↓
Analyze dimensions
 ↓
Find portrait/cover-like image
 ↓
Extract cover
 ↓
Display in Library

If the PDF does not contain an embedded cover image, the system can render candidate pages as images and use the most suitable page.

The extracted cover is displayed in the book library.


---

📚 3. Book Library

The library displays uploaded books using their actual extracted covers.

Example:

┌──────────────────────────┐
│                          │
│       📕 BOOK COVER      │
│                          │
│                          │
└──────────────────────────┘

The Great Gatsby

72% Complete

[Open Book]

Users can select a book and continue reading.


---

📖 4. Interactive PDF Reader

The application displays the actual PDF pages.

Supported functionality includes:

Single-page view

Two-page/book view

Page number

Previous page

Next page

Page thumbnails

Direct page navigation

Click-to-read

Reading position tracking


Example:

◀

        ┌───────────────┐
        │               │
        │    PAGE 73    │
        │               │
        └───────────────┘

                    ▶

             Page 73 / 180


---

✨ 5. Animated Page Turning

Moving between pages includes an animated transition.

Page 73
   ↓
   ✨ Flip
   ↓
Page 74

The goal is to provide a more realistic digital-book experience.


---

🔊 6. Continuous AI Reading

BookReader can read the book continuously.

Instead of requiring the user to click every paragraph:

Sentence
 ↓
Sentence
 ↓
Paragraph
 ↓
Next paragraph
 ↓
Next page
 ↓
Next chapter

The reader continues automatically until the user pauses or reaches the end of the selected section.


---

🟡 7. Sentence-Level Highlighting

While BookReader is speaking, the current sentence is highlighted.

Example:

John walked into the room.

🟡 He looked around.

Nobody was there.

The highlight moves as narration progresses.

This synchronizes:

PDF → Text → Sentence → Voice


---

🔄 8. Automatic Page Synchronization

The system associates text with the page from which it was extracted.

Page 73
 ├── Paragraph 1
 │    ├── Sentence 1
 │    ├── Sentence 2
 │    └── Sentence 3
 │
 └── Paragraph 2
      ├── Sentence 1
      └── Sentence 2

When the reader reaches the end of Page 73:

Page 73
 ↓
Finish narration
 ↓
Page-turn animation
 ↓
Page 74
 ↓
Continue narration


---

🎙️ 9. Voice Assistant

Users can control BookReader using natural language.

Examples:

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


---

🧠 10. Voice Intent Recognition

Voice commands are converted into structured intents.

Example:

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

Reader moves to Page 50

Possible intents include:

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


---

🗣️ 11. Multilingual Support

BookReader supports multilingual interaction and reading.

Possible languages include:

English

Kannada

Hindi

Telugu

Tamil

Malayalam

Japanese

French

Spanish


The user can select a preferred reading language.

Example:

English Book
      ↓
Select Kannada
      ↓
Translate content
      ↓
Kannada TTS
      ↓
🔊 Kannada narration


---

🌍 12. Accent / Voice Selection

The application can provide different available voice options depending on the browser/platform or configured speech provider.

For example:

Language:
English

Voice:
Indian English
American English

Speed:
0.9×

Users can adjust:

Language

Voice

Speed

Volume



---

🧠 13. AI Book Question Answering

Users can ask questions about the uploaded book.

Examples:

"Who is the main character?"

"What happened in this chapter?"

"Why did the character leave?"

"Who is this person?"

"What happened previously?"

"Explain this scene."

The AI retrieves relevant content from the uploaded book before generating an answer.


---

🔎 14. RAG-Based Book Understanding

BookReader can use Retrieval-Augmented Generation.

The processing pipeline is:

PDF
 ↓
Text Extraction
 ↓
Cleaning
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
Answer

This allows the AI to answer questions using the contents of the uploaded book rather than relying only on general model knowledge.


---

🛡️ 15. Spoiler Protection

BookReader can restrict answers to the user's current reading position.

Example:

Current position:
Chapter 4

User:
"What happens at the end of the book?"

Instead of revealing future events:

BookReader:

Spoiler protection is enabled.
I can answer questions based on
the content you've reached so far.


---

📚 16. Chapter and Part Detection

BookReader analyzes the book structure.

Example:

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

Users can request:

> "Start Part 2."



or:

> "Go to Chapter 5."




---

🎉 17. End-of-Part Interaction

After finishing a part, BookReader asks:

Part 1 Complete 🎉

Would you like me to:

[🧠 Give me a summary]

[▶ Move to Part 2]

The user can respond by voice:

> "Summary."



or:

> "Move to the next part."




---

🧠 18. AI Summaries

BookReader can generate:

Current page summary

Current section summary

Chapter summary

Part summary

Story-so-far summary


Example:

> "BookReader, summarize what I've read so far."



The summary can respect spoiler protection.


---

🌍 19. Translation

Users can translate selected text or current content.

Example:

English:

John suddenly realized
that something was wrong.

             ↓

Kannada:

ಜಾನ್‌ಗೆ ಏನೋ ತಪ್ಪಾಗಿದೆ
ಎಂಬುದು ಇದ್ದಕ್ಕಿದ್ದಂತೆ ಅರಿವಾಯಿತು.


---

💡 20. Explain Selected Text

The user can select a sentence.

A contextual menu appears:

🔊 Read
🧠 Explain
🌍 Translate
🔖 Bookmark

Selecting Explain sends the selected text to the AI.

Example:

Selected:

"He finally understood the truth."

AI:

This means that the character
finally realized what had actually
happened.


---

🔖 21. Bookmarks

Users can bookmark specific locations.

A bookmark contains:

Book
Part
Chapter
Page
Paragraph
Sentence

Example:

🔖 Bookmark

The Great Gatsby
Chapter 4
Page 73

"He suddenly realized..."


---

📝 22. Notes

Users can add personal notes.

Example:

Page 73

📝 Important character introduction.

Voice command:

> "BookReader, add a note here: important character introduction."




---

💾 23. Reading Progress

BookReader stores the user's reading position.

Example:

Book:
The Great Gatsby

Progress:
72%

Part:
3

Chapter:
4

Page:
73

Sentence:
2


---

▶️ 24. Resume Reading

When the user returns to the book:

📚 Welcome Back

You stopped at:

Chapter 4
Page 73
Sentence 2

[▶ Continue Reading]

The application restores the previous reading location.


---

📊 25. Reading Statistics

The application can track:

Books read
Pages read
Reading time
Words read
Parts completed
Reading progress

Example:

📊 Reading Statistics

Books Read       5
Pages Read     642
Reading Time  18h 32m
Words Read  145,820


---

📖 26. Reader Modes

BookReader provides:

Single Page

┌───────────────┐
│               │
│    PDF PAGE   │
│               │
└───────────────┘

Two-Page Book View

┌───────────────┬───────────────┐
│    PAGE 72    │    PAGE 73    │
│               │               │
└───────────────┴───────────────┘

Split Reader

┌────────────────┬────────────────┐
│                │                │
│    PDF PAGE    │      TEXT      │
│                │ 🟡 Highlight   │
│                │                │
└────────────────┴────────────────┘


---

🏗️ Architecture

┌────────────────────┐
                         │      React.js      │
                         │      Frontend      │
                         └─────────┬──────────┘
                                   │
                              REST API
                                   │
                         ┌─────────▼──────────┐
                         │       FastAPI      │
                         │       Backend      │
                         └─────────┬──────────┘
                                   │
             ┌─────────────────────┼─────────────────────┐
             │                     │                     │
             ▼                     ▼                     ▼
       PDF Processing         AI / RAG Engine       Voice Engine
             │                     │                     │
             ▼                     ▼                     ▼
         PyMuPDF              Embeddings                STT
         PDF.js               Vector Search              │
             │                     │                     ▼
             ▼                     ▼                     TTS
        Book Text                 LLM
             │
             ▼
           MySQL


---

🛠️ Technology Stack

Frontend

React.js

Vite

JavaScript

HTML5

CSS3

React-PDF / PDF.js


Backend

Python

FastAPI

REST API

Uvicorn


Database

MySQL

SQLAlchemy

PyMySQL


PDF Processing

PyMuPDF

Pillow

PDF.js


AI

LLM

RAG

Embeddings

Semantic Search

Prompt Engineering


Voice

Speech Recognition

Text-to-Speech

Browser Speech APIs or configured speech services


Development

Git

GitHub

VS Code

Postman

npm

Python Virtual Environment



---

📁 Project Structure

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


---

⚙️ Installation & Setup

Prerequisites

Install:

Python 3.10+

Node.js 18+

npm

MySQL

Git


AWS/Azure are not required for local development.


---

1️⃣ Clone the Repository

git clone https://github.com/your-username/bookreader-ai.git
cd bookreader-ai


---

2️⃣ Backend Setup

Open a terminal:

cd backend

Create a virtual environment:

Windows

python -m venv venv
venv\Scripts\activate

macOS/Linux

python3 -m venv venv
source venv/bin/activate

Install dependencies:

pip install -r requirements.txt


---

3️⃣ Backend Environment Variables

Create:

backend/.env

Example:

DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/bookreader

SECRET_KEY=your_secret_key

LLM_API_KEY=your_api_key

Do not commit .env to GitHub.


---

4️⃣ MySQL Database

Start MySQL and create the database:

CREATE DATABASE bookreader;

If the project contains a schema:

mysql -u root -p bookreader < database/schema.sql

Or execute database/schema.sql through MySQL Workbench.


---

5️⃣ Start FastAPI Backend

From the backend directory:

uvicorn app.main:app --reload

Backend:

http://127.0.0.1:8000

Swagger API documentation:

http://127.0.0.1:8000/docs


---

6️⃣ Frontend Setup

Open a second terminal.

From the project root:

cd frontend

Install dependencies:

npm install

Create:

frontend/.env

Add:

VITE_API_URL=http://127.0.0.1:8000

Start the frontend:

npm run dev

Frontend:

http://localhost:5173


---

▶️ Run the Complete Application

You need two terminals.

Terminal 1 — Backend

cd BookReader/backend
venv\Scripts\activate
uvicorn app.main:app --reload

Terminal 2 — Frontend

cd BookReader/frontend
npm run dev

Then open:

http://localhost:5173


---

🔄 Complete Application Flow

USER
                   │
                   ▼
             Upload PDF
                   │
                   ▼
          FastAPI Backend
                   │
        ┌──────────┼──────────┐
        ▼          ▼          ▼
      Cover      Text       Structure
    Extraction Extraction   Detection
        │          │          │
        └──────────┼──────────┘
                   ▼
              Book Stored
                   │
                   ▼
              React Reader
                   │
       ┌───────────┼───────────┐
       ▼           ▼           ▼
    PDF View      Text       Voice
       │           │           │
       └───────────┼───────────┘
                   ▼
             AI BookReader
                   │
       ┌───────────┼───────────┐
       ▼           ▼           ▼
      RAG        Summary    Translation
       │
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
      🔊


---

🧪 Testing

Test the backend:

http://127.0.0.1:8000/docs

Check:

GET /api/health

Expected:

{
  "status": "ok"
}

Frontend:

http://localhost:5173

Test:

PDF upload

Cover extraction

Book opening

Page navigation

Page animation

Text extraction

Continuous reading

Sentence highlighting

Pause/resume

Voice commands

Page commands

AI questions

Summary

Translation

Bookmarks

Notes

Progress saving

Resume reading

Multilingual interaction



---

🔐 Security

The project should:

Validate PDF uploads

Restrict file types

Limit upload size

Sanitize file names

Keep API keys in .env

Never expose secret keys in React

Validate API requests

Protect uploaded books

Use authentication when deployed for multiple users


.gitignore:

.env
venv/
node_modules/
__pycache__/
uploads/
*.pyc


---

🧪 Example Usage

Upload

Upload → book.pdf

Processing

✓ PDF validated
✓ Cover detected
✓ Text extracted
✓ Parts detected
✓ Chapters detected
✓ Book indexed

Open

📕 Click Book Cover
        ↓
📖 Open Book

Read

> "BookReader, start from here."



PDF page
   +
Current text
   +
🟡 Sentence highlight
   +
🔊 Voice

Navigate

> "BookReader, next page."



✨ Page animation
       ↓
Page 74
       ↓
Continue reading

Ask

> "Who is the main character?"



🧠 Retrieve relevant book content
        ↓
Generate answer
        ↓
🔊 Speak answer

Finish Part

Part 1 Complete

[Summary]

[Next Part]


---

📈 Future Enhancements

OCR for scanned books

EPUB support

DOCX support

Offline/local LLM

Character relationship graphs

Automatic character profiles

Image understanding

Book illustration recognition

Emotion-aware narration

Multiple narrator voices

Mobile application

Cloud synchronization

Reading streaks

Advanced accessibility

Dyslexia-friendly mode

AI-generated book illustrations

Automatic audiobook chapter generation



---

💼 Portfolio Description

BookReader AI — AI-Powered Multilingual Conversational PDF Reader

BookReader AI is a full-stack intelligent reading platform that transforms PDF books into interactive digital reading experiences. It combines PDF processing, AI-powered book understanding, RAG-based question answering, multilingual translation, speech recognition, text-to-speech, synchronized sentence highlighting, animated page navigation, bookmarks, summaries, and persistent reading progress.

Tech Stack

React.js, Python, FastAPI, MySQL, PyMuPDF, PDF.js, RAG, LLMs, Embeddings, Semantic Search, Speech Recognition, Text-to-Speech, REST APIs


---

📄 Resume Description

BookReader AI — AI-Powered Multilingual Conversational PDF Reader
React.js, Python, FastAPI, MySQL, RAG, LLM, PyMuPDF, PDF.js, Speech AI

Developed an AI-powered PDF reading assistant supporting continuous audiobook-style narration, multilingual interaction, and natural-language voice commands.

Implemented RAG-based contextual Q&A, spoiler-aware retrieval, summaries, translation, and book-specific conversational understanding.

Built an interactive PDF reader with automatic cover extraction, page-turn animations, sentence-level highlighting, synchronized TTS, bookmarks, and persistent reading progress.

Designed a full-stack architecture using React.js, FastAPI, MySQL, PDF processing, semantic search, embeddings, and speech technologies.



---

🌟 Project Highlights

Feature	BookReader AI

PDF Upload	✅
Automatic Cover Detection	✅
Actual PDF Reader	✅
Page Navigation	✅
Page Animation	✅
Single/Double Page View	✅
Continuous Reading	✅
Text-to-Speech	✅
Sentence Highlighting	✅
Voice Commands	✅
Multilingual Support	✅
Translation	✅
AI Q&A	✅
RAG	✅
Spoiler Protection	✅
Chapter/Part Detection	✅
AI Summaries	✅
Bookmarks	✅
Notes	✅
Reading Progress	✅
Resume Reading	✅
Reading Statistics	✅
AWS Required	❌
Azure Required	❌



---

🏆 Project Vision

BookReader AI is designed to bridge the gap between a physical book, PDF reader, audiobook, and AI assistant.

📕 BOOK
                 │
                 ▼
          ┌──────────────┐
          │ BookReader AI│
          └──────┬───────┘
                 │
       ┌─────────┼─────────┐
       ▼         ▼         ▼
      📖        🔊        🤖
     READ      LISTEN     ASK
       │         │         │
       └─────────┼─────────┘
                 ▼
             🌍 LEARN
                 │
                 ▼
          📚 UNDERSTAND

> BookReader AI — Your book doesn't just sit on the screen. It reads, listens, understands, and talks with you.
