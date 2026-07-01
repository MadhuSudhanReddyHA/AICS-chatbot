import React, { useState, useRef, useEffect } from 'react';
import { Moon, Sun, Send, Bot, User, BookOpen, Code, Database, Cpu, MessageSquare, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import axios from 'axios';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  sources?: string[];
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

const SAMPLE_TOPICS = [
  { icon: Code, title: 'Data Structures', description: 'Arrays, Linked Lists, Trees, Graphs' },
  { icon: Cpu, title: 'Algorithms', description: 'Sorting, Searching, Dynamic Programming' },
  { icon: Database, title: 'Database Systems', description: 'SQL, NoSQL, Database Design' },
  { icon: BookOpen, title: 'Software Engineering', description: 'Design Patterns, Testing, Architecture' },
];

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentSession = chatSessions.find(session => session.id === currentSessionId);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
    };
    setChatSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setActiveTab('chat');
  };

  const deleteSession = (sessionId: string) => {
    setChatSessions(prev => prev.filter(session => session.id !== sessionId));
    if (currentSessionId === sessionId) {
      setCurrentSessionId(null);
    }
  };

  const updateSessionTitle = (sessionId: string, firstMessage: string) => {
    const title = firstMessage.slice(0, 30) + (firstMessage.length > 30 ? '...' : '');
    setChatSessions(prev => 
      prev.map(session => 
        session.id === sessionId ? { ...session, title } : session
      )
    );
  };

  const sendMessage = async () => {
    if (!message.trim() || isLoading) return;

    let sessionId = currentSessionId;
    if (!sessionId) {
      createNewSession();
      sessionId = Date.now().toString();
      setCurrentSessionId(sessionId);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content: message.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    // Add user message
    setChatSessions(prev => 
      prev.map(session => 
        session.id === sessionId 
          ? { ...session, messages: [...session.messages, userMessage] }
          : session
      )
    );

    // Update session title if it's the first message
    const session = chatSessions.find(s => s.id === sessionId);
    if (!session || session.messages.length === 0) {
      updateSessionTitle(sessionId, message.trim());
    }

    setMessage('');
    setIsLoading(true);

    try {
      // Call backend chat API
      const { data } = await axios.post('/api/chat', {
        message: message.trim(),
        session_id: sessionId,
      });

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data?.response ?? 'No response received.',
        sender: 'bot',
        timestamp: new Date(),
        sources: Array.isArray(data?.sources) ? data.sources : [],
      };

      setChatSessions(prev => 
        prev.map(session => 
          session.id === sessionId 
            ? { ...session, messages: [...session.messages, botMessage] }
            : session
        )
      );
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
      };

      setChatSessions(prev => 
        prev.map(session => 
          session.id === sessionId 
            ? { ...session, messages: [...session.messages, errorMessage] }
            : session
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const mockChatbotResponse = async (userMessage: string): Promise<{ content: string; sources: string[] }> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    // Mock responses based on keywords
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('data structure') || lowerMessage.includes('array') || lowerMessage.includes('linked list')) {
      return {
        content: `# Data Structures Overview\n\nData structures are fundamental concepts in computer science that organize and store data efficiently. Here are the key types:\n\n## Arrays\n- **Definition**: Contiguous memory locations storing elements of the same type\n- **Time Complexity**: O(1) access, O(n) insertion/deletion\n- **Use Cases**: When you need fast random access to elements\n\n\`\`\`python\n# Array example\narr = [1, 2, 3, 4, 5]\nprint(arr[2])  # O(1) access\n\`\`\`\n\n## Linked Lists\n- **Definition**: Linear data structure with nodes containing data and pointers\n- **Time Complexity**: O(n) access, O(1) insertion/deletion at known position\n- **Use Cases**: Dynamic size, frequent insertions/deletions\n\n\`\`\`python\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\`\`\`\n\n**Key Differences:**\n- Arrays: Fixed size, contiguous memory, fast access\n- Linked Lists: Dynamic size, non-contiguous, efficient insertion/deletion`,
        sources: ['Introduction to Algorithms - CLRS', 'Data Structures and Algorithms in Python', 'GeeksforGeeks - Data Structures']
      };
    }
    
    if (lowerMessage.includes('algorithm') || lowerMessage.includes('sorting') || lowerMessage.includes('search')) {
      return {
        content: `# Algorithm Analysis\n\nAlgorithms are step-by-step procedures for solving computational problems. Here's an overview of common algorithms:\n\n## Sorting Algorithms\n\n### Quick Sort\n- **Time Complexity**: Average O(n log n), Worst O(n²)\n- **Space Complexity**: O(log n)\n- **Strategy**: Divide and conquer\n\n\`\`\`python\ndef quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)\n\`\`\`\n\n### Merge Sort\n- **Time Complexity**: O(n log n) in all cases\n- **Space Complexity**: O(n)\n- **Strategy**: Divide and conquer, stable sort\n\n## Search Algorithms\n\n### Binary Search\n- **Prerequisite**: Sorted array\n- **Time Complexity**: O(log n)\n- **Space Complexity**: O(1)\n\n\`\`\`python\ndef binary_search(arr, target):\n    left, right = 0, len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1\n\`\`\``,
        sources: ['Algorithm Design Manual - Skiena', 'Introduction to Algorithms - CLRS', 'LeetCode Algorithm Patterns']
      };
    }
    
    if (lowerMessage.includes('database') || lowerMessage.includes('sql') || lowerMessage.includes('nosql')) {
      return {
        content: `# Database Systems\n\nDatabases are organized collections of data that can be easily accessed, managed, and updated.\n\n## SQL Databases (Relational)\n\n### Key Concepts\n- **ACID Properties**: Atomicity, Consistency, Isolation, Durability\n- **Normalization**: Organizing data to reduce redundancy\n- **Joins**: Combining data from multiple tables\n\n### Common SQL Operations\n\n\`\`\`sql\n-- Create table\nCREATE TABLE students (\n    id INT PRIMARY KEY,\n    name VARCHAR(100),\n    email VARCHAR(100) UNIQUE,\n    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n\n-- Insert data\nINSERT INTO students (name, email) VALUES ('John Doe', 'john@example.com');\n\n-- Query with JOIN\nSELECT s.name, c.course_name\nFROM students s\nJOIN enrollments e ON s.id = e.student_id\nJOIN courses c ON e.course_id = c.id;\n\`\`\`\n\n## NoSQL Databases\n\n### Types\n1. **Document**: MongoDB, CouchDB\n2. **Key-Value**: Redis, DynamoDB\n3. **Column-Family**: Cassandra, HBase\n4. **Graph**: Neo4j, Amazon Neptune\n\n### When to Use NoSQL\n- Flexible schema requirements\n- Horizontal scaling needs\n- Big data applications\n- Real-time web applications\n\n### MongoDB Example\n\`\`\`javascript\n// Insert document\ndb.users.insertOne({\n    name: \"Alice\",\n    email: \"alice@example.com\",\n    preferences: {\n        theme: \"dark\",\n        notifications: true\n    }\n});\n\n// Query with conditions\ndb.users.find({ \"preferences.theme\": \"dark\" });\n\`\`\``,
        sources: ['Database System Concepts - Silberschatz', 'MongoDB Documentation', 'SQL Performance Explained']
      };
    }
    
    // Default response
    return {
      content: `I'm an AI assistant specialized in Computer Science topics! I can help you with:\n\n- **Data Structures**: Arrays, Linked Lists, Trees, Graphs, Hash Tables\n- **Algorithms**: Sorting, Searching, Dynamic Programming, Graph Algorithms\n- **Database Systems**: SQL, NoSQL, Database Design, Query Optimization\n- **Software Engineering**: Design Patterns, Testing, System Architecture\n- **Programming Concepts**: OOP, Functional Programming, Concurrency\n- **System Design**: Scalability, Load Balancing, Microservices\n\nFeel free to ask me specific questions about any of these topics! For example:\n- \"Explain the difference between arrays and linked lists\"\n- \"How does quicksort work?\"\n- \"What are the ACID properties in databases?\"\n- \"Explain the MVC design pattern\"`,
      sources: ['Computer Science Curriculum', 'Algorithm Textbooks', 'Software Engineering Best Practices']
    };
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const exportChat = () => {
    if (!currentSession) return;
    
    const chatData = {
      title: currentSession.title,
      messages: currentSession.messages,
      exportedAt: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentSession.title.replace(/[^a-z0-9]/gi, '_')}_chat.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? 'dark bg-black text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">AI CS Tutor</h1>
              <p className="text-sm text-muted-foreground">Your Computer Science Learning Assistant</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Sun className="h-4 w-4" />
              <Switch
                checked={darkMode}
                onCheckedChange={setDarkMode}
              />
              <Moon className="h-4 w-4" />
            </div>
            <Button onClick={createNewSession} className="bg-blue-600 hover:bg-blue-700">
              <MessageSquare className="h-4 w-4 mr-2" />
              New Chat
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="h-[calc(100vh-200px)]">
              <CardHeader>
                <CardTitle className="text-lg">Chat History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-280px)]">
                  <div className="p-4 space-y-2">
                    {chatSessions.map((session) => (
                      <div
                        key={session.id}
                        className={`p-3 rounded-lg cursor-pointer transition-colors group ${
                          currentSessionId === session.id
                            ? 'bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                        onClick={() => setCurrentSessionId(session.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{session.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {session.messages.length} messages
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSession(session.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {chatSessions.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No chat sessions yet.\nStart a new conversation!
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-[calc(100vh-200px)]">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="chat">Chat</TabsTrigger>
                <TabsTrigger value="topics">Topics</TabsTrigger>
              </TabsList>
              
              <TabsContent value="chat" className="h-[calc(100%-60px)]">
                <Card className="h-full flex flex-col">
                  {currentSession ? (
                    <>
                      <CardHeader className="flex-shrink-0">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{currentSession.title}</CardTitle>
                          <Button variant="outline" size="sm" onClick={exportChat}>
                            <Download className="h-4 w-4 mr-2" />
                            Export
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col p-0">
                        <ScrollArea className="flex-1 p-4">
                          <div className="space-y-4">
                            {currentSession.messages.map((msg) => (
                              <div key={msg.id} className={`flex items-start space-x-3 ${
                                msg.sender === 'user' ? 'justify-end' : 'justify-start'
                              }`}>
                                {msg.sender === 'bot' && (
                                  <Avatar className="h-8 w-8 bg-blue-600">
                                    <AvatarFallback>
                                      <Bot className="h-4 w-4 text-white" />
                                    </AvatarFallback>
                                  </Avatar>
                                )}
                                <div className={`max-w-[80%] rounded-lg p-3 ${
                                  msg.sender === 'user'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-800'
                                }`}>
                                  {msg.sender === 'bot' ? (
                                    <div className="prose prose-sm dark:prose-invert max-w-none">
                                      <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                          code({ node, inline, className, children, ...props }) {
                                            const match = /language-(\w+)/.exec(className || '');
                                            return !inline && match ? (
                                              <SyntaxHighlighter
                                                style={darkMode ? oneDark : oneLight}
                                                language={match[1]}
                                                PreTag="div"
                                                {...props}
                                              >
                                                {String(children).replace(/\n$/, '')}
                                              </SyntaxHighlighter>
                                            ) : (
                                              <code className={className} {...props}>
                                                {children}
                                              </code>
                                            );
                                          },
                                        }}
                                      >
                                        {msg.content}
                                      </ReactMarkdown>
                                      {msg.sources && msg.sources.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                          <p className="text-xs font-medium text-muted-foreground mb-1">Sources:</p>
                                          <ul className="text-xs text-muted-foreground space-y-1">
                                            {msg.sources.map((source, index) => (
                                              <li key={index}>• {source}</li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <p className="text-sm">{msg.content}</p>
                                  )}
                                  <p className="text-xs opacity-70 mt-2">
                                    {msg.timestamp.toLocaleTimeString()}
                                  </p>
                                </div>
                                {msg.sender === 'user' && (
                                  <Avatar className="h-8 w-8 bg-green-600">
                                    <AvatarFallback>
                                      <User className="h-4 w-4 text-white" />
                                    </AvatarFallback>
                                  </Avatar>
                                )}
                              </div>
                            ))}
                            {isLoading && (
                              <div className="flex items-start space-x-3">
                                <Avatar className="h-8 w-8 bg-blue-600">
                                  <AvatarFallback>
                                    <Bot className="h-4 w-4 text-white" />
                                  </AvatarFallback>
                                </Avatar>
                                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                                  <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                  </div>
                                </div>
                              </div>
                            )}
                            <div ref={messagesEndRef} />
                          </div>
                        </ScrollArea>
                        <Separator />
                        <div className="p-4">
                          <div className="flex space-x-2">
                            <textarea
                              ref={textareaRef}
                              value={message}
                              onChange={(e) => setMessage(e.target.value)}
                              onKeyPress={handleKeyPress}
                              placeholder="Ask me anything about Computer Science..."
                              className="flex-1 min-h-[60px] max-h-[120px] p-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 bg-background"
                              disabled={isLoading}
                            />
                            <Button
                              onClick={sendMessage}
                              disabled={!message.trim() || isLoading}
                              className="bg-blue-600 hover:bg-blue-700 px-6"
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            Press Enter to send, Shift+Enter for new line
                          </p>
                        </div>
                      </CardContent>
                    </>
                  ) : (
                    <CardContent className="flex-1 flex items-center justify-center">
                      <div className="text-center">
                        <Bot className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Welcome to AI CS Tutor!</h3>
                        <p className="text-muted-foreground mb-4">
                          Start a new conversation to get help with Computer Science topics.
                        </p>
                        <Button onClick={createNewSession} className="bg-blue-600 hover:bg-blue-700">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Start New Chat
                        </Button>
                      </div>
                    </CardContent>
                  )}
                </Card>
              </TabsContent>
              
              <TabsContent value="topics" className="h-[calc(100%-60px)]">
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle>Computer Science Topics</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Explore key areas I can help you with
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {SAMPLE_TOPICS.map((topic, index) => {
                        const Icon = topic.icon;
                        return (
                          <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow"
                                onClick={() => {
                                  setMessage(`Tell me about ${topic.title}`);
                                  setActiveTab('chat');
                                  if (!currentSessionId) {
                                    createNewSession();
                                  }
                                }}>
                            <CardContent className="p-4">
                              <div className="flex items-start space-x-3">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                  <Icon className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                  <h4 className="font-semibold">{topic.title}</h4>
                                  <p className="text-sm text-muted-foreground">{topic.description}</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                    
                    <Separator className="my-6" />
                    
                    <div className="space-y-4">
                      <h4 className="font-semibold">Sample Questions</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          "What's the difference between arrays and linked lists?",
                          "Explain how quicksort algorithm works",
                          "What are the ACID properties in databases?",
                          "How does binary search tree work?",
                          "Explain the MVC design pattern",
                          "What is Big O notation?"
                        ].map((question, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            className="justify-start h-auto p-3 text-left"
                            onClick={() => {
                              setMessage(question);
                              setActiveTab('chat');
                              if (!currentSessionId) {
                                createNewSession();
                              }
                            }}
                          >
                            {question}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;