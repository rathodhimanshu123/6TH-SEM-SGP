// ElevenLabs Voice Service for Text-to-Speech
import axios from 'axios';
import { Readable } from 'stream';

interface VoiceOptions {
  text: string;
  language: 'english' | 'hindi';
  voiceId?: string;
}

export class VoiceService {
  private apiKey: string;
  private apiUrl: string = 'https://api.elevenlabs.io/v1';

  // ElevenLabs Voice IDs (using free tier voices)
  private voiceIds = {
    english: '21m00Tcm4TlvDq8ikWAM', // Rachel - Free tier voice
    hindi: 'pNInz6obpgDQGcFmaJgB',   // Default Hindi voice
  };

  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY || '';
    if (!this.apiKey || this.apiKey === 'your_elevenlabs_api_key') {
      console.warn('⚠️ ELEVENLABS_API_KEY not set. Voice features will be disabled.');
    } else {
      console.log('✅ ElevenLabs API key configured successfully');
    }
  }

  /**
   * Convert text to speech
   */
  async textToSpeech(options: VoiceOptions): Promise<Buffer | null> {
    const { text, language, voiceId } = options;

    if (!this.apiKey || this.apiKey === 'your_elevenlabs_api_key') {
      console.error('ElevenLabs API key not configured');
      throw new Error('Voice feature is not available yet. Please configure ElevenLabs API key.');
    }

    const selectedVoiceId = voiceId || this.voiceIds[language];

    try {
      const response = await axios.post(
        `${this.apiUrl}/text-to-speech/${selectedVoiceId}`,
        {
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.5,
            use_speaker_boost: true
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
        }
      );

      return Buffer.from(response.data);
      
    } catch (error: any) {
      // Try to parse the error response
      let errorMessage = 'Failed to generate speech';
      if (error.response?.data) {
        try {
          const errorData = Buffer.isBuffer(error.response.data) 
            ? JSON.parse(error.response.data.toString()) 
            : error.response.data;
          console.error('ElevenLabs API Error:', JSON.stringify(errorData, null, 2));
          errorMessage = errorData.detail?.message || errorData.message || errorMessage;
        } catch (e) {
          console.error('ElevenLabs API Error:', error.response.data);
        }
      } else {
        console.error('ElevenLabs API Error:', error.message);
      }
      throw new Error(errorMessage);
    }
  }

  /**
   * Get audio stream (for real-time playback)
   */
  async getAudioStream(options: VoiceOptions): Promise<Readable | null> {
    const audioBuffer = await this.textToSpeech(options);
    
    if (!audioBuffer) {
      return null;
    }

    const stream = new Readable();
    stream.push(audioBuffer);
    stream.push(null);
    
    return stream;
  }

  /**
   * Get available voices
   */
  async getAvailableVoices() {
    if (!this.apiKey) {
      return [];
    }

    try {
      const response = await axios.get(`${this.apiUrl}/voices`, {
        headers: {
          'xi-api-key': this.apiKey,
        },
      });

      return response.data.voices;
      
    } catch (error) {
      console.error('Failed to fetch voices:', error);
      return [];
    }
  }

  /**
   * Generate audio for teaching explanation
   */
  async generateTeachingAudio(explanation: string, language: 'english' | 'hindi') {
    // Split long explanations into chunks
    const chunks = this.splitTextIntoChunks(explanation, 1000);
    const audioBuffers: Buffer[] = [];

    for (const chunk of chunks) {
      const buffer = await this.textToSpeech({
        text: chunk,
        language,
      });

      if (buffer) {
        audioBuffers.push(buffer);
      }
    }

    // Concatenate all buffers
    return Buffer.concat(audioBuffers);
  }

  /**
   * Split text into manageable chunks
   */
  private splitTextIntoChunks(text: string, maxLength: number): string[] {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks: string[] = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= maxLength) {
        currentChunk += sentence;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }
}

export default new VoiceService();
