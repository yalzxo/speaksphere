/**
 * Web Speech API helper service for live speech-to-text transcription.
 * Maintains full transcript continuously across audio timeouts and network boundary events.
 */

export interface SpeechRecognitionResult {
  transcript: string;
  interimTranscript: string;
  wordCount: number;
}

export class SpeechTracker {
  private recognition: any = null;
  private isListening: boolean = false;
  private finalTranscript: string = '';
  private latestInterim: string = '';
  private onTranscriptUpdate?: (res: SpeechRecognitionResult) => void;

  constructor(onTranscriptUpdate?: (res: SpeechRecognitionResult) => void) {
    this.onTranscriptUpdate = onTranscriptUpdate;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            const addedText = event.results[i][0].transcript.trim();
            if (addedText && !this.finalTranscript.endsWith(addedText)) {
              this.finalTranscript += (this.finalTranscript ? ' ' : '') + addedText;
            }
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        this.latestInterim = interimTranscript;
        const fullText = (this.finalTranscript + ' ' + interimTranscript).trim();
        const wordCount = fullText.split(/\s+/).filter(Boolean).length;

        if (this.onTranscriptUpdate) {
          this.onTranscriptUpdate({
            transcript: this.finalTranscript.trim(),
            interimTranscript,
            wordCount,
          });
        }
      };

      this.recognition.onerror = (event: any) => {
        console.warn('Speech recognition event notice:', event.error);
      };

      // Auto-restart on continuous end so entire speech transcript is continuously captured
      this.recognition.onend = () => {
        if (this.isListening) {
          try {
            this.recognition.start();
          } catch (e) {
            // Ignore
          }
        }
      };
    }
  }

  public start(): boolean {
    if (!this.recognition) return false;
    try {
      this.finalTranscript = '';
      this.latestInterim = '';
      this.isListening = true;
      this.recognition.start();
      return true;
    } catch (err) {
      console.warn('Failed to start speech recognition:', err);
      return false;
    }
  }

  public stop(): string {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore
      }
    }
    return this.getTranscript();
  }

  public getTranscript(): string {
    const full = (this.finalTranscript + ' ' + this.latestInterim).trim();
    return full;
  }
}
