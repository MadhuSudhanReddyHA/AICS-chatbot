# AI CS Chatbot with RAG

An intelligent chatbot designed specifically for Computer Science students, featuring Retrieval-Augmented Generation (RAG) to provide accurate and contextual answers to CS-related questions.

## 🎯 Problem Statement

Computer Science students often struggle to find quick, accurate answers to their technical questions across various domains like Data Structures, Algorithms, Database Systems, Software Engineering, and System Design. Traditional search methods can be time-consuming and may not provide contextually relevant information.

## ✨ Features

### Core Features
- **Intelligent Chat Interface**: Clean, modern chat UI with message history
- **RAG-Powered Responses**: Retrieval-Augmented Generation for accurate, contextual answers
- **CS Domain Expertise**: Specialized knowledge base covering key CS topics
- **Code Syntax Highlighting**: Proper formatting for code snippets and examples
- **Session Management**: Create, manage, and export chat sessions
- **Dark/Light Mode**: Toggle between themes for comfortable viewing
- **Topic Suggestions**: Pre-defined CS topics and sample questions

### Advanced Features
- **Knowledge Base Search**: Direct search through the CS knowledge repository
- **Markdown Support**: Rich text formatting for better readability
- **Responsive Design**: Works seamlessly across desktop and mobile devices
- **Real-time Processing**: Instant responses with loading indicators

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **React Markdown** for rich text rendering
- **React Syntax Highlighter** for code formatting
- **Lucide React** for icons
- **Vite** for fast development and building

### Backend
- **Flask** (Python web framework)
- **scikit-learn** for TF-IDF vectorization and similarity matching
- **Flask-CORS** for cross-origin requests
- **Gunicorn** for production deployment

### AI/ML Components
- **TF-IDF Vectorization** for document representation
- **Cosine Similarity** for relevant document retrieval
- **Custom Knowledge Base** with CS-specific content
- **RAG Architecture** for enhanced response generation

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- Git

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-cs-chatbot
   ```

2. **Setup Backend**
   ```bash
   cd backend
   python -m venv venv
   
   # On Windows
   venv\Scripts\activate
   
   # On macOS/Linux
   source venv/bin/activate
   
   pip install -r requirements.txt
   python app.py
   ```

3. **Setup Frontend** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

### Docker Deployment

1. **Build and run with Docker**
   ```bash
   docker build -t ai-cs-chatbot .
   docker run -p 5000:5000 ai-cs-chatbot
   ```

2. **Access the application**
   - Application: http://localhost:5000

## 📖 Usage Guide

### Getting Started
1. **Start a Conversation**: Type your CS-related question in the chat input
2. **Explore Topics**: Click on suggested topics for quick access to common questions
3. **Manage Sessions**: Create new chat sessions or delete old ones
4. **Export Chats**: Save your conversation history for future reference
5. **Toggle Theme**: Switch between light and dark modes for comfortable viewing

### Sample Questions
- "Explain the difference between arrays and linked lists"
- "What is the time complexity of quicksort?"
- "How does database normalization work?"
- "What are the SOLID principles in software engineering?"
- "Explain the CAP theorem in distributed systems"

## 🔌 API Endpoints

### Chat Endpoints
- `POST /api/chat` - Send a message and get AI response
- `GET /api/health` - Health check endpoint
- `GET /api/topics` - Get available CS topics
- `POST /api/search` - Search the knowledge base

### Request/Response Examples

**Chat Request:**
```json
{
  "message": "What is a binary search tree?",
  "session_id": "session_123"
}
```

**Chat Response:**
```json
{
  "response": "A binary search tree (BST) is a hierarchical data structure...",
  "session_id": "session_123",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 📁 Project Structure

```
ai-cs-chatbot/
├── frontend/
│   ├── src/
│   │   ├── components/ui/     # Reusable UI components
│   │   ├── lib/              # Utility functions
│   │   ├── App.tsx           # Main application component
│   │   └── main.tsx          # Application entry point
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── app.py               # Flask application
│   └── requirements.txt     # Python dependencies
├── Dockerfile              # Multi-stage Docker build
└── README.md
```

## 🤖 RAG Implementation

### Knowledge Base
The system uses a curated knowledge base covering:
- **Data Structures**: Arrays, linked lists, trees, graphs, hash tables
- **Algorithms**: Sorting, searching, dynamic programming, graph algorithms
- **Database Systems**: SQL, normalization, indexing, transactions
- **Software Engineering**: Design patterns, SOLID principles, testing
- **System Design**: Scalability, distributed systems, microservices

### Retrieval Process
1. **Query Processing**: User question is preprocessed and vectorized
2. **Document Retrieval**: TF-IDF similarity matching finds relevant documents
3. **Context Assembly**: Top matching documents provide context
4. **Response Generation**: AI generates response using retrieved context

### Similarity Scoring
- Uses cosine similarity for document matching
- Threshold-based filtering for relevance
- Fallback responses for out-of-domain queries

## 🔧 Development

### Frontend Development
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
npm run preview      # Preview production build
```

### Backend Development
```bash
cd backend
python app.py        # Start Flask development server
pip install -r requirements.txt  # Install dependencies
```

### Code Style
- **Frontend**: ESLint + Prettier configuration
- **Backend**: PEP 8 Python style guide
- **Components**: Functional components with TypeScript
- **Styling**: Tailwind CSS utility classes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:
1. Check the [Issues](../../issues) page for existing solutions
2. Create a new issue with detailed description
3. Include steps to reproduce the problem
4. Provide system information and error logs

## 🚀 Future Enhancements

- [ ] Integration with external CS resources and documentation
- [ ] Voice input/output capabilities
- [ ] Multi-language support
- [ ] Advanced code execution environment
- [ ] Personalized learning paths
- [ ] Integration with popular CS learning platforms
- [ ] Real-time collaboration features
- [ ] Advanced analytics and learning insights

---

**Built with ❤️ for Computer Science students**

# AI CS Chatbot

This project is a full-stack AI-powered CS tutor built with a Flask backend and a React + Vite + TypeScript frontend.

## Getting Started

- Backend runs on `http://localhost:5000`.
- Frontend dev server runs on `http://localhost:5173` and proxies API calls from `/api/*` to the backend.

## OpenAI API Key Setup

To enable ChatGPT-powered answers, you must configure an OpenAI API key.

### For Local Development (recommended)

1. Create a file at `backend/.env`.
2. Paste your key as:
   
   ```
   OPENAI_API_KEY=sk-your-key-here
   ```
3. Start the backend from the `backend` directory; the app automatically loads this key via `python-dotenv`.

Notes:
- Your key should be generated from your OpenAI account. Students should create their own key and paste it into `backend/.env` as shown above.
- Never commit real keys to version control.

### For Docker

- Pass the environment variable at runtime:
  
  ```powershell
  docker run -p 5000:5000 -e OPENAI_API_KEY=sk-your-key-here your-image:tag
  ```
  
- Or copy a `.env` file into the image and ensure the backend loads it.

## How the Chat Flow Works

- Frontend posts to `/api/chat` with `{ message, session_id }`.
- Vite dev proxy forwards `/api/*` to `http://localhost:5000`.
- Backend calls OpenAI using `OPENAI_API_KEY` and returns `{ success, response, sources, metadata }`.

## Run Locally

Backend:

```powershell
# From project root
cd backend
python -m flask run -p 5000
```

Frontend (dev):

```powershell
# From project root
cd frontend
npm install
npm run dev
```

Production build and preview:

```powershell
cd frontend
npm run build
npm run preview
```

## Tips

- If the preview server is used, ensure the backend is reachable at `http://localhost:5000`. The dev server’s proxy works automatically.
- If you see API errors, confirm that the backend is running and the `OPENAI_API_KEY` is correctly loaded.