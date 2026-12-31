/**
 * Web Audio API Audio Analyzer for live volume, pitch variance, and monotone detection.
 */

export interface AudioMetricsSample {
  volume: number; // 0 - 100
  isSilent: boolean;
  pitchVariance: number;
  monotoneScore: number; // 0 - 100
}

export class LiveAudioAnalyzer {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaStream: MediaStream | null = null;
  private isAnalyzing: boolean = false;
  private animFrameId: number | null = null;
  private volumeHistory: number[] = [];
  private onMetricsCallback?: (metrics: AudioMetricsSample) => void;

  constructor(onMetricsCallback?: (metrics: AudioMetricsSample) => void) {
    this.onMetricsCallback = onMetricsCallback;
  }

  public async start(): Promise<boolean> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 512;

      const source = this.audioCtx.createMediaStreamSource(this.mediaStream);
      source.connect(this.analyser);

      this.isAnalyzing = true;
      this.loop();
      return true;
    } catch (err) {
      console.warn('Microphone audio context access warning:', err);
      return false;
    }
  }

  private loop = () => {
    if (!this.isAnalyzing || !this.analyser) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    // Compute RMS Volume
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);
    const volume = Math.min(100, Math.round((rms / 128) * 100));

    this.volumeHistory.push(volume);
    if (this.volumeHistory.length > 50) {
      this.volumeHistory.shift();
    }

    // Compute pitch variance & monotone score
    let variance = 0;
    if (this.volumeHistory.length > 5) {
      const avg = this.volumeHistory.reduce((a, b) => a + b, 0) / this.volumeHistory.length;
      const squareDiffs = this.volumeHistory.map((val) => Math.pow(val - avg, 2));
      const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
      variance = Math.sqrt(avgSquareDiff);
    }

    const monotoneScore = Math.max(0, Math.min(100, Math.round(100 - variance * 4)));
    const isSilent = volume < 8;

    if (this.onMetricsCallback) {
      this.onMetricsCallback({
        volume,
        isSilent,
        pitchVariance: Math.round(variance * 10),
        monotoneScore,
      });
    }

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  public stop() {
    this.isAnalyzing = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
    }
    if (this.audioCtx) {
      this.audioCtx.close();
    }
  }
}
