from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import logging
from datetime import datetime, timezone
from dotenv import load_dotenv

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

SYSTEM_PROMPT = (
    "You are a helpful and knowledgeable Computer Science tutor chatbot. "
    "Answer questions clearly and directly. Use concise explanations, "
    "include short code examples when relevant, and structure longer "
    "answers with headings or bullet points. If a question is outside "
    "Computer Science, still do your best to answer helpfully."
)

GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")


class CSChatbot:
    """Simple chatbot that sends every user message to the Groq API (free tier)."""

    def __init__(self):
        self.groq_api_key = os.getenv("GROQ_API_KEY")
        self._groq_client = None
        self._init_error = None

        if not self.groq_api_key:
            self._init_error = (
                "GROQ_API_KEY is not set. Create a .env file next to app.py "
                "with a line like GROQ_API_KEY=gsk_... and restart the server. "
                "Get a free key at https://console.groq.com/keys"
            )
            logger.warning(self._init_error)
            return

        try:
            from groq import Groq
            self._groq_client = Groq(api_key=self.groq_api_key)
            logger.info("Groq client initialized successfully.")
        except Exception as e:
            self._init_error = f"Failed to initialize Groq client: {e}"
            logger.error(self._init_error)
            self._groq_client = None

    def is_ready(self) -> bool:
        return self._groq_client is not None

    def generate_response(self, user_message: str, session_id: str = None) -> dict:
        if self._groq_client is None:
            # Return a clear, honest error instead of a canned answer,
            # so setup problems are obvious instead of silently hidden.
            return {
                'content': (
                    "The chatbot is not connected to Groq right now. "
                    f"Reason: {self._init_error}"
                ),
                'sources': [],
                'error': True,
                'timestamp': datetime.now(timezone.utc).isoformat()
            }

        try:
            completion = self._groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_message},
                ],
                temperature=0.4,
            )
            text = completion.choices[0].message.content
            return {
                'content': text.strip() if text else "I couldn't generate a response. Please try again.",
                'sources': [f'Groq ({GROQ_MODEL})'],
                'error': False,
                'timestamp': datetime.now(timezone.utc).isoformat()
            }
        except Exception as e:
            logger.exception("Groq request failed")
            return {
                'content': f"Sorry, the request to Groq failed: {e}",
                'sources': [],
                'error': True,
                'timestamp': datetime.now(timezone.utc).isoformat()
            }


# Initialize global chatbot instance
chatbot = CSChatbot()


@app.route('/api/health', methods=['GET'])
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'ok',
        'groq_ready': chatbot.is_ready(),
        'model': GROQ_MODEL,
        'timestamp': datetime.now(timezone.utc).isoformat()
    }), 200


@app.route('/api/chat', methods=['POST'])
@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json(force=True)
        user_message = (data.get('message') or '').strip()
        session_id = data.get('session_id')

        if not user_message:
            return jsonify({
                'success': False,
                'error': 'Empty message',
                'response': 'Please provide a question or message.',
            }), 400

        result = chatbot.generate_response(user_message, session_id)
        return jsonify({
            'success': not result.get('error', False),
            'response': result.get('content', ''),
            'sources': result.get('sources', []),
            'metadata': {
                'timestamp': result.get('timestamp'),
                'session_id': session_id
            }
        }), 200

    except Exception as e:
        logger.exception("Error in /chat endpoint")
        return jsonify({
            'success': False,
            'error': str(e),
            'response': 'Sorry, something went wrong while processing your request.'
        }), 500


@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500


# Path to built frontend (works both locally and in Docker)
FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend', 'dist'))


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path: str):
    try:
        full_path = os.path.join(FRONTEND_DIST, path) if path else os.path.join(FRONTEND_DIST, 'index.html')
        if path and os.path.exists(full_path) and os.path.isfile(full_path):
            return send_from_directory(FRONTEND_DIST, path)
        return send_from_directory(FRONTEND_DIST, 'index.html')
    except Exception as e:
        logger.error(f"Static serve error: {e}")
        return jsonify({'success': False, 'error': 'Static file serving failed'}), 500


if __name__ == '__main__':
    if not chatbot.is_ready():
        print("=" * 70)
        print("WARNING: Groq client is not initialized.")
        print(chatbot._init_error)
        print("The server will still start, but /api/chat will return an error")
        print("message instead of real answers until this is fixed.")
        print("=" * 70)

    app.run(debug=True, host='0.0.0.0', port=5000)