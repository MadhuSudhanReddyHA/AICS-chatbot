import unittest

from backend.app import chatbot


class ChatbotKnowledgeTests(unittest.TestCase):
    def test_stack_question_returns_relevant_document(self):
        results = chatbot.knowledge_base.search("What is a stack", top_k=3)
        self.assertTrue(results, "Expected a stack question to match a document")
        titles = [result["title"] for result in results]
        self.assertTrue(any("Stack" in title for title in titles))

    def test_cap_theorem_question_returns_relevant_document(self):
        results = chatbot.knowledge_base.search("What is the CAP theorem", top_k=3)
        self.assertTrue(results, "Expected CAP theorem question to match a document")
        combined = " ".join(result["content"] for result in results).lower()
        self.assertIn("cap", combined)

    def test_singleton_pattern_question_returns_relevant_document(self):
        results = chatbot.knowledge_base.search("Explain singleton pattern", top_k=3)
        self.assertTrue(results, "Expected singleton pattern question to match a document")
        combined = " ".join(result["content"] for result in results).lower()
        self.assertIn("singleton", combined)


if __name__ == "__main__":
    unittest.main()
