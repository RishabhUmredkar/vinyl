import { catalogProvider, userDataProvider } from "./storage";
import { useLibraryStore } from "../stores/libraryStore";
import { usePlayerStore } from "../stores/playerStore";
import { useQueueStore } from "../stores/queueStore";
import { useProfileStore } from "../stores/profileStore";

const SAVE_POSITION_INTERVAL_MS = 5000;

/**
 * Single source of truth for actual audio playback. Owns one <audio>
 * element for the whole app's lifetime. UI components never touch
 * <audio> directly — they call methods here, and read state from
 * playerStore (which this class keeps in sync).
 */
class AudioEngine {
  private audio: HTMLAudioElement;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private savePositionTimer: number | null = null;

  constructor() {
    this.audio = new Audio();
    this.audio.crossOrigin = "anonymous";
    this.attachListeners();
  }

  private attachListeners() {
    const { setIsPlaying, setCurrentTime, setDuration } = usePlayerStore.getState();

    this.audio.addEventListener("play", () => setIsPlaying(true));
    this.audio.addEventListener("pause", () => setIsPlaying(false));

    this.audio.addEventListener("loadedmetadata", () => {
      setDuration(this.audio.duration || 0);
    });

    this.audio.addEventListener("timeupdate", () => {
      setCurrentTime(this.audio.currentTime);
    });

    this.audio.addEventListener("ended", () => {
      void this.handleEnded();
    });
  }

  /** Lazily creates the Web Audio graph — only once, on first real playback,
   * since browsers require a user gesture before AudioContext can start. */
  private ensureAudioContext() {
    if (this.audioCtx) return;
    try {
      this.audioCtx = new AudioContext();
      this.sourceNode = this.audioCtx.createMediaElementSource(this.audio);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
    } catch {
      // If this fails (e.g. CORS on the audio source), playback still
      // works — the visualizer will just fall back to a placeholder
      // animation instead of reacting to real audio.
      this.audioCtx = null;
      this.analyser = null;
    }
  }

  /** Exposes the analyser node for the visualizer UI (Step 6+). May be null. */
  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  async loadAndPlay(songId: string) {
    const song = useLibraryStore.getState().getSongById(songId);
    if (!song) {
      console.error(`Song "${songId}" not found in library.`);
      return;
    }

    this.audio.src = catalogProvider.getStreamUrl(song);
    usePlayerStore.getState().setCurrentSong(songId);

    try {
      await this.audio.play();
      this.ensureAudioContext();
      this.startPositionSaving();
      await this.logPlay(songId);
    } catch (err) {
      console.error("Playback failed:", err);
    }
  }

  async togglePlayPause() {
    if (this.audio.paused) {
      if (!this.audio.src) return; // nothing loaded yet
      await this.audio.play();
      this.ensureAudioContext();
      this.startPositionSaving();
    } else {
      this.audio.pause();
      this.stopPositionSaving();
      await this.savePosition();
    }
  }

  seek(sec: number) {
    this.audio.currentTime = sec;
  }

  setVolume(v: number) {
    this.audio.volume = v;
    usePlayerStore.getState().setVolume(v);
  }

  setPlaybackRate(rate: number) {
    this.audio.playbackRate = rate;
    usePlayerStore.getState().setPlaybackRate(rate);
  }

  async skipNext() {
    const nextSongId = await useQueueStore.getState().advance();
    if (nextSongId) {
      await this.loadAndPlay(nextSongId);
    } else {
      this.audio.pause();
    }
  }

  async skipPrevious() {
    // If we're more than 3s into the song, restart it instead of going back
    // a track — this matches how Spotify etc. behave.
    if (this.audio.currentTime > 3) {
      this.seek(0);
      return;
    }
    const prevSongId = await useQueueStore.getState().goBack();
    if (prevSongId) {
      await this.loadAndPlay(prevSongId);
    }
  }

  private async handleEnded() {
    const { repeatMode } = useQueueStore.getState();
    if (repeatMode === "one") {
      this.seek(0);
      await this.audio.play();
      return;
    }
    await this.skipNext();
  }

  private async logPlay(songId: string) {
    const profile = useProfileStore.getState().currentProfile;
    if (!profile) return;
    await userDataProvider.logPlay(profile.id, songId);
  }

  private async savePosition() {
    const profile = useProfileStore.getState().currentProfile;
    const songId = usePlayerStore.getState().currentSongId;
    if (!profile || !songId) return;
    await userDataProvider.saveLastPlayed(profile.id, songId, this.audio.currentTime);
  }

  private startPositionSaving() {
    this.stopPositionSaving();
    this.savePositionTimer = window.setInterval(() => {
      void this.savePosition();
    }, SAVE_POSITION_INTERVAL_MS);
  }

  private stopPositionSaving() {
    if (this.savePositionTimer !== null) {
      window.clearInterval(this.savePositionTimer);
      this.savePositionTimer = null;
    }
  }
}

// One shared instance for the whole app.
export const audioEngine = new AudioEngine();