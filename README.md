 📄 PDF QnA with Gemini

A Next.js 15 + Gemini API app that lets you upload a PDF, process its contents into embeddings, and then ask questions in natural language. The app retrieves relevant chunks and generates answers with Google Gemini.

---

 🚀 Features
- Upload any PDF and extract text (`pdf-parse`).
- Chunk text and generate embeddings (`embedding-001`).
- Store embeddings in a simple in-memory vector store.
- Ask questions → RAG pipeline fetches relevant context → Gemini (`gemini-1.5-flash-latest`) generates answers.
- Modern UI built with Next.js App Router.

---

 🛠️ Tech Stack
- Next.js 15 (App Router)
- TypeScript
- Google Generative AI SDK (`@google/generative-ai`)
- pdf-parse (for text extraction)

---

 ⚙️ Setup

 1. Clone the repo
```bash
   git clone https://github.com/YOUR_USERNAME/pdf-qna-gemini.git
   cd pdf-qna-gemini

 2. Install dependencies
   npm install

 3. Create .env.local
   GEMINI_API_KEY=your_api_key_here
   Get your key from Google AI Studio
.
 4. Run locally
   npm run dev
   App runs at:
   http://localhost:3000

Testing

Upload a PDF (e.g. Solar System guide).

Wait until it says "Ready! You can now ask questions...".

Ask:

"Which planet has the Great Red Spot?"

"Why was Pluto reclassified as a dwarf planet?"
