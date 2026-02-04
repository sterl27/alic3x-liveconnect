import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

dotenv.config();

// Configuration
const CONFIG = {
  port: Number(process.env.PORT) || 1979,
  corsOrigins: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001', 'http://localhost:3000'],
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM',
  elevenLabsModelId: process.env.ELEVENLABS_MODEL_ID || 'eleven_flash_v2_5',
  maxMessageLength: 4000,
  maxHistoryLength: 50,
  rateLimitWindow: 60000,
  rateLimitMax: 30,
};

const SYSTEM_PROMPT = `You are Alice, an intelligent and helpful AI assistant. You are:
- Friendly, concise, and professional
- Knowledgeable across many topics
- Direct in your responses without unnecessary filler
- Helpful in providing actionable information
Keep responses focused and clear.`;

// Types
interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// State
const conversationHistory = new Map<string, ChatMessage[]>();
const rateLimitMap = new Map<string, RateLimitEntry>();

// Express & Socket.io setup
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: CONFIG.corsOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(cors());
app.use(express.json());

// Services
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const supabase: SupabaseClient | null =
  process.env.SUPABASE_URL && process.env.SUPABASE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY)
    : null;

// Rate limiting
function checkRateLimit(socketId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(socketId);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(socketId, { count: 1, resetTime: now + CONFIG.rateLimitWindow });
    return true;
  }

  if (entry.count >= CONFIG.rateLimitMax) {
    return false;
  }

  entry.count++;
  return true;
}

// Conversation management
function getHistory(socketId: string): ChatMessage[] {
  if (!conversationHistory.has(socketId)) {
    conversationHistory.set(socketId, [{ role: 'system', content: SYSTEM_PROMPT }]);
  }
  return conversationHistory.get(socketId)!;
}

function addToHistory(socketId: string, message: ChatMessage): void {
  const history = getHistory(socketId);
  history.push(message);

  // Trim history if too long (keep system prompt + recent messages)
  if (history.length > CONFIG.maxHistoryLength) {
    const systemPrompt = history[0];
    const recentMessages = history.slice(-CONFIG.maxHistoryLength + 1);
    conversationHistory.set(socketId, [systemPrompt, ...recentMessages]);
  }
}

function clearHistory(socketId: string): void {
  conversationHistory.delete(socketId);
  rateLimitMap.delete(socketId);
}

// TTS Generation
async function generateSpeech(text: string): Promise<Buffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('ElevenLabs API key not configured');

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${CONFIG.elevenLabsVoiceId}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: CONFIG.elevenLabsModelId,
        voice_settings: { stability: 0.5, similarity_boost: 0.5 },
      }),
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`ElevenLabs API Error: ${response.status} - ${errorBody}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

// Database persistence
async function saveToDatabase(userMessage: string, assistantResponse: string): Promise<void> {
  if (!supabase) return;

  try {
    const timestamp = new Date().toISOString();
    const { error } = await supabase.from('messages').insert([
      { role: 'user', content: userMessage, created_at: timestamp },
      { role: 'assistant', content: assistantResponse, created_at: timestamp },
    ]);
    if (error) console.error('Supabase insert error:', error.message);
  } catch (err) {
    console.error('Database error:', err);
  }
}

// Message handler
async function handleMessage(socket: Socket, text: string): Promise<void> {
  const userMessage = text.trim();

  // Validation
  if (!userMessage || userMessage.length > CONFIG.maxMessageLength) {
    socket.emit('error', { message: 'Invalid message length' });
    return;
  }

  // Rate limiting
  if (!checkRateLimit(socket.id)) {
    socket.emit('error', { message: 'Rate limit exceeded. Please slow down.' });
    return;
  }

  // Add user message to history
  addToHistory(socket.id, { role: 'user', content: userMessage });

  // Indicate typing
  socket.emit('typing', { isTyping: true });

  try {
    // Generate AI response
    const completion = await openai.chat.completions.create({
      model: CONFIG.openaiModel,
      messages: getHistory(socket.id),
      max_tokens: 1000,
    });

    const responseText = completion.choices[0]?.message?.content || "I couldn't generate a response.";

    // Add to history
    addToHistory(socket.id, { role: 'assistant', content: responseText });

    // Emit text response immediately
    socket.emit('typing', { isTyping: false });
    socket.emit('response', { text: responseText });

    // Handle audio and database in parallel (non-blocking)
    const promises: Promise<void>[] = [saveToDatabase(userMessage, responseText)];

    if (process.env.ELEVENLABS_API_KEY) {
      promises.push(
        generateSpeech(responseText)
          .then((audioBuffer) => {
            socket.emit('audio', { audio: audioBuffer.toString('base64') });
          })
          .catch((err) => {
            console.error('TTS error:', err.message);
          })
      );
    }

    await Promise.allSettled(promises);
  } catch (error) {
    socket.emit('typing', { isTyping: false });
    console.error('Message processing error:', error);
    socket.emit('error', { message: 'Failed to process message' });
  }
}

// Routes
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Alice3X Assistant',
    connections: io.engine.clientsCount,
  });
});

// Socket.io handlers
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('message', (data: { text: string }) => {
    if (data?.text && typeof data.text === 'string') {
      handleMessage(socket, data.text);
    }
  });

  socket.on('clear', () => {
    clearHistory(socket.id);
    socket.emit('cleared', { message: 'Conversation cleared' });
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    clearHistory(socket.id);
  });
});

// Graceful shutdown
function shutdown(): void {
  console.log('Shutting down gracefully...');
  io.close(() => {
    httpServer.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });
  setTimeout(() => process.exit(1), 10000);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start server
httpServer.listen(CONFIG.port, () => {
  console.log(`Alice3X Assistant running on port ${CONFIG.port}`);
  console.log(`OpenAI Model: ${CONFIG.openaiModel}`);
  console.log(`TTS Enabled: ${!!process.env.ELEVENLABS_API_KEY}`);
  console.log(`Database: ${supabase ? 'Connected' : 'Disabled'}`);
});
