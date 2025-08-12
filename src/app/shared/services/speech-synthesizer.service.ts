import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SpeechOptions {
  voice?: SpeechSynthesisVoice;
  rate?: number;
  pitch?: number;
  volume?: number;
}

@Injectable({
  providedIn: 'root'
})
export class SpeechSynthesizerService {
  private synthesis: SpeechSynthesis;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = new BehaviorSubject<boolean>(false);
  
  constructor() {
    this.synthesis = window.speechSynthesis;
    this.loadVoices();
    
    // Handle voice loading
    if (this.synthesis.onvoiceschanged !== undefined) {
      this.synthesis.onvoiceschanged = () => {
        this.loadVoices();
      };
    }
  }

  /**
   * Speak text using Web Speech API
   */
  speak(text: string, language: string = 'en-US', options: SpeechOptions = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synthesis) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // Cancel any ongoing speech
      this.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set language
      utterance.lang = language;
      
      // Set voice if available
      const voice = this.getVoiceForLanguage(language) || options.voice;
      if (voice) {
        utterance.voice = voice;
      }
      
      // Set speech parameters
      utterance.rate = options.rate || 1.0;
      utterance.pitch = options.pitch || 1.0;
      utterance.volume = options.volume || 1.0;
      
      // Event handlers
      utterance.onend = () => {
        resolve();
      };
      
      utterance.onerror = (event) => {
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };
      
      // Speak the text
      this.synthesis.speak(utterance);
    });
  }

  /**
   * Stop current speech
   */
  stop(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  /**
   * Pause current speech
   */
  pause(): void {
    if (this.synthesis) {
      this.synthesis.pause();
    }
  }

  /**
   * Resume paused speech
   */
  resume(): void {
    if (this.synthesis) {
      this.synthesis.resume();
    }
  }

  /**
   * Check if speech synthesis is supported
   */
  isSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  /**
   * Check if currently speaking
   */
  isSpeaking(): boolean {
    return this.synthesis ? this.synthesis.speaking : false;
  }

  /**
   * Check if speech is paused
   */
  isPaused(): boolean {
    return this.synthesis ? this.synthesis.paused : false;
  }

  /**
   * Get available voices
   */
  getVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  /**
   * Get voices loaded observable
   */
  getVoicesLoaded(): Observable<boolean> {
    return this.voicesLoaded.asObservable();
  }

  /**
   * Get voice for specific language
   */
  getVoiceForLanguage(language: string): SpeechSynthesisVoice | null {
    const voice = this.voices.find(v => v.lang.startsWith(language.split('-')[0]));
    return voice || null;
  }

  /**
   * Get voices for specific language
   */
  getVoicesForLanguage(language: string): SpeechSynthesisVoice[] {
    const languageCode = language.split('-')[0];
    return this.voices.filter(v => v.lang.startsWith(languageCode));
  }

  private loadVoices(): void {
    if (this.synthesis) {
      this.voices = this.synthesis.getVoices();
      this.voicesLoaded.next(this.voices.length > 0);
    }
  }
}