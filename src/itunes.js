const searchCache = new Map();

export function appleMusicUrl(song) {
  return `https://music.apple.com/de/search?term=${encodeURIComponent(`${song.title} ${song.artist}`)}`;
}

export function spotifyUrl(song) {
  return `https://open.spotify.com/search/${encodeURIComponent(`${song.title} ${song.artist}`)}`;
}

function fallback(song) {
  return {
    status: 'fallback',
    title: song.title,
    artist: song.artist,
    artwork: null,
    previewUrl: null,
    appleUrl: appleMusicUrl(song),
    spotifyUrl: spotifyUrl(song),
  };
}

async function requestPreview(song) {
  const query = `${song.title} ${song.artist}`;
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=1`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) return fallback(song);
    const data = await response.json();
    const result = Array.isArray(data.results) ? data.results[0] : null;
    if (!result || !result.previewUrl) return fallback(song);
    const artwork = typeof result.artworkUrl100 === 'string' ? result.artworkUrl100.replace('100x100bb', '400x400bb') : null;
    return {
      status: 'ok',
      title: result.trackName || song.title,
      artist: result.artistName || song.artist,
      artwork,
      previewUrl: result.previewUrl,
      appleUrl: result.trackViewUrl || appleMusicUrl(song),
      spotifyUrl: spotifyUrl(song),
    };
  } catch {
    // Netzwerkfehler, Zeitüberschreitung oder blockierte Anfrage: Fallback-Links bleiben nutzbar.
    return fallback(song);
  } finally {
    clearTimeout(timeout);
  }
}

export function loadSongPreview(song) {
  const key = `${song.title}|${song.artist}`;
  if (!searchCache.has(key)) {
    searchCache.set(key, requestPreview(song));
  }
  return searchCache.get(key);
}

export class PreviewController {
  constructor(audioElement) {
    this.audio = audioElement;
    this.currentKey = null;
    this.handlers = new Map();
    this.phase = 'stopped';
    this.raf = null;
    this.duration = 30;
    this.boundLoop = this.loop.bind(this);

    this.audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
        this.duration = this.audio.duration;
      }
      this.emitProgress();
    });
    this.audio.addEventListener('ended', () => {
      const key = this.currentKey;
      this.stopInternal();
      if (key) {
        this.emitState(key, 'stopped');
        this.emitProgress(key, 0, 0);
      }
    });
    this.audio.addEventListener('error', () => {
      const key = this.currentKey;
      if (!key) return;
      this.cancelLoop();
      this.phase = 'error';
      this.emitState(key, 'error');
    });
  }

  register(key, handlers) {
    this.handlers.set(key, handlers);
  }

  clear() {
    this.stop();
    this.handlers.clear();
  }

  emitState(key, phase) {
    const handler = this.handlers.get(key);
    if (handler?.onState) handler.onState(phase);
  }

  emitProgress(key = this.currentKey, current = this.audio.currentTime, duration = this.duration) {
    if (!key) return;
    const handler = this.handlers.get(key);
    if (handler?.onProgress) handler.onProgress(current, duration);
  }

  loop() {
    if (this.phase !== 'playing') return;
    this.emitProgress();
    this.raf = requestAnimationFrame(this.boundLoop);
  }

  cancelLoop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  stopInternal() {
    this.cancelLoop();
    this.audio.pause();
    try {
      this.audio.currentTime = 0;
    } catch {
      // ignorieren, falls noch keine Metadaten geladen sind
    }
    this.phase = 'stopped';
    this.currentKey = null;
  }

  stop() {
    const previousKey = this.currentKey;
    if (!previousKey) return;
    this.stopInternal();
    this.emitState(previousKey, 'stopped');
    this.emitProgress(previousKey, 0, this.duration);
  }

  async toggle(key, previewUrl) {
    if (this.currentKey === key && this.phase === 'playing') {
      this.stop();
      return;
    }
    if (this.currentKey === key && this.phase === 'loading') {
      this.stop();
      return;
    }
    if (this.currentKey && this.currentKey !== key) {
      const previous = this.currentKey;
      this.stopInternal();
      this.emitState(previous, 'stopped');
      this.emitProgress(previous, 0, this.duration);
    }
    this.currentKey = key;
    this.phase = 'loading';
    this.duration = 30;
    this.emitState(key, 'loading');
    this.emitProgress(key, 0, 30);
    this.audio.pause();
    this.audio.src = previewUrl;
    this.audio.preload = 'auto';
    try {
      this.audio.load();
      await this.audio.play();
      if (this.currentKey !== key) return;
      this.phase = 'playing';
      this.emitState(key, 'playing');
      this.cancelLoop();
      this.raf = requestAnimationFrame(this.boundLoop);
    } catch {
      if (this.currentKey !== key) return;
      this.cancelLoop();
      this.phase = 'error';
      this.emitState(key, 'error');
    }
  }
}
