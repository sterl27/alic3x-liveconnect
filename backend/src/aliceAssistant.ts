import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

const PORT = process.env.PORT || 1979;

// Middleware
app.use(cors());
app.use(express.json());

// OpenAI Setup
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Supabase Setup
const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_KEY || ''
);

// ElevenLabs Configuration
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Default voice (Rachel)
const ELEVENLABS_MODEL_ID = 'eleven_flash_v2_5'; // Low latency model for agents

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Alice3X Assistant' });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });

  // Handle client message
  socket.on('message', async (data: { text: string }) => {
    try {
      // Basic validation
      if (!data.text || typeof data.text !== 'string' || data.text.trim().length === 0) {
        socket.emit('error', { message: 'Invalid or empty message received.' });
        return;
      }

      const userMessage = data.text.trim();
      console.log('Received message:', userMessage);

      // 1. Generate text response using OpenAI
      const completion = await openai.chat.completions.create({
        messages: [{ role: 'user', content: userMessage }],
        model: 'gpt-3.5-turbo', // Or gpt-4
      });

      const responseText = completion.choices[0].message.content || "I'm not sure what to say.";
      
      // Emit text response
      socket.emit('response', { text: responseText });

      // Save conversation to Supabase
      if (process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
        try {
          const { error } = await supabase.from('messages').insert([
            { role: 'user', content: userMessage, created_at: new Date().toISOString() },
            { role: 'assistant', content: responseText, created_at: new Date().toISOString() }
          ]);
          if (error) console.error('Supabase insert error:', error.message);
        } catch (dbError) {
          console.error('Database connection error:', dbError);
        }
      }

      // 2. Generate Audio response using ElevenLabs
      if (ELEVENLABS_API_KEY) {
        try {
          const audioBuffer = await generateSpeech(responseText);
          socket.emit('audio', { audio: audioBuffer.toString('base64') });
        } catch (audioError) {
          console.error('ElevenLabs generation error:', audioError);
          socket.emit('error', { message: 'Failed to generate audio' });
        }
      }

    } catch (error) {
      console.error('Error processing message:', error);
      socket.emit('error', { message: 'Internal server error' });
    }
  });
});

async function generateSpeech(text: string): Promise<Buffer> {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': ELEVENLABS_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      model_id: ELEVENLABS_MODEL_ID,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.5,
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`ElevenLabs API Error: ${response.status} ${errorBody}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
