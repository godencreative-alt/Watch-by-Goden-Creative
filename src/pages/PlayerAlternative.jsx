import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Maximize, Minimize, X, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn, pickEpisodes, pickTitle, pickPlayerUrl } from '../lib/utils';
import { useTranslation } from '../lib/i18n';
import { api } from '../services';

const PlayerAlternative = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const t = useTranslation();

  const [state, setState] = useState({
    url: '',
    detailPath: '',
    season: null,
    episode: null,
    episodes: [],
    title: 'Loading…',
    mode: 'loading',
    isTheater: false,
    isPlaying: false,
    showControls: true,
    hasError: false,
    currentSrc: '',
  });

  // Hide controls on idle
  const hideTimer = useRef(null);
  const resetHide = () => {
    setState((s) => ({ ...s, showControls: true }));
    clearTimeout(hideHide.current);
    hideHide.current = setTimeout(() => {
      setState((s) => ({ ...s, showControls: false }));
    }, 3000);
  };

  useEffect(() => {
    const url = searchParams.get('url');
    const detailPath = searchParams.get('detailPath') || '';
    const season = searchParams.get('season');
    const episode = searchParams.get('episode');
    if (!url) {
      navigate(-1);
      return;
    }

    const init = async () => {
      let episodes = [];
      let title = 'Player';
      if (detailPath) {
        const detailRes = await api.getDetail(detailPath);
        if (detailRes.success) {
          const d = detailRes.data;
          episodes = pickEpisodes(d) || [];
          title = pickTitle(d) || 'Player';
          if (episodes.length === 0 && pickPlayerUrl(d)) {
            episodes = [{ url: pickPlayerUrl(d), mode: 'hls', episode: 1, season: 1 }];
          }
        }
      }
      const isHls = url.includes('.m3u8');
      setState((s) => ({
        ...s,
        url,
        detailPath,
        season: season ? Number(season) : null,
        episode: episode ? Number(episode) : null,
        episodes,
        title,
        mode: isHls ? 'hls' : 'iframe',
        currentSrc: url,
        hasError: false,
      }));
    };
    init();
  }, []);

  // HLS init
  useEffect(() => {
    if (state.mode !== 'hls' || !state.currentSrc || !videoRef.current) return;
    let hls;
    const initHls = async () => {
      try {
        const Hls = (await import('hls.js')).default;
        if (Hls.isSupported()) {
          hls = new Hls({ startLevel: -1 });
          hls.loadSource(state.currentSrc);
          hls.attachMedia(videoRef.current);
          hls.on(Hls.Events.ERROR, (_, data) => {
            if (data.fatal) {
              setState((s) => ({ ...s, hasError: true, mode: 'iframe' }));
            }
          });
        } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
          videoRef.current.src = state.currentSrc;
        } else {
          setState((s) => ({ ...s, mode: 'iframe' }));
        }
      } catch {
        setState((s) => ({ ...s, mode: 'iframe' }));
      }
    };
    initHls();
    return () => { if (hls) hls.destroy(); };
  }, [state.mode, state.currentSrc]);

  // Prev/next episode
  const currentEp = useMemo(() => {
    return state.episodes.find(
      (ep) =>
        (state.episode == null || ep.episode === state.episode) &&
        (state.season == null || ep.season === state.season),
    );
  }, [state.episodes, state.episode, state.season]);

  const currentIdx = state.episodes.indexOf(currentEp);

  const goTo = (ep) => {
    if (!ep?.url) return;
    const params = new URLSearchParams();
    params.set('url', ep.url);
    if (state.detailPath) params.set('detailPath', state.detailPath);
    if (ep.season) params.set('season', ep.season);
    if (ep.episode) params.set('episode', ep.episode);
    setState((s) => ({
      ...s,
      currentSrc: ep.url,
      episode: ep.episode,
      season: ep.season,
      mode: ep.mode === 'iframe' ? 'iframe' : 'hls',
      hasError: false,
    }));
    navigate(`/player?${params.toString()}`, { replace: true });
  };

  const prevEp = currentIdx > 0 ? state.episodes[currentIdx - 1] : null;
  const nextEp = currentIdx < state.episodes.length - 1 ? state.episodes[currentIdx + 1] : null;

  const toggleTheater = () => setState((s) => ({ ...s, isTheater: !s.isTheater }));

  if (state.mode === 'loading') {
    return (
      <div className="min-h-screen bg-snow flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-frost border-t-indigo animate-spin mx-auto mb-4" />
          <p className="font-display text-xl neon-text">Memuat player…</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('bg-snow min-h-screen transition-all duration-300', state.isTheater && 'fixed inset-0 z-[100] bg-snow')}>
      {/* Top bar */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-3 border-b border-ink/10 bg-snow transition-all duration-300',
        state.isTheater && 'fixed top-0 inset-x-0 z-[101]',
      )}>
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="font-medium text-sm text-ink truncate flex-1">{state.title}</h1>
        {currentEp && (
          <span className="text-xs font-semibold text-muted tabular-nums shrink-0">
            EP {currentEp.episode || currentEp.number || '?'}
          </span>
        )}
        <Button variant="ghost" size="icon" onClick={toggleTheater}>
          {state.isTheater ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </Button>
        {state.isTheater && (
          <Button variant="ghost" size="icon" onClick={toggleTheater}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Player area */}
      <div className={cn('transition-all duration-300', state.isTheater ? 'pt-14' : '')}>
        {state.mode === 'hls' ? (
          <div
            className="relative w-full bg-black aspect-video"
            onMouseMove={resetHide}
            onClick={resetHide}
          >
            <video
              ref={videoRef}
              controls={state.showControls}
              autoPlay
              className="w-full h-full"
              onPlay={() => setState((s) => ({ ...s, isPlaying: true }))}
              onPause={() => setState((s) => ({ ...s, isPlaying: false }))}
            />
          </div>
        ) : (
          <div className="relative w-full bg-black aspect-video">
            {state.currentSrc && (
              <iframe
                src={state.currentSrc}
                title="Player"
                allowFullScreen
                className="w-full h-full"
              />
            )}
            {!state.currentSrc && (
              <div className="flex items-center justify-center h-full text-snow">
                <p className="text-center text-sm">Tidak ada sumber video.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Episode nav */}
      {state.episodes.length > 1 && (
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between gap-4">
          <button
            onClick={() => goTo(prevEp)}
            disabled={!prevEp}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-frost text-ink text-sm font-semibold hover:bg-indigo hover:text-indigo-foreground disabled:opacity-30 disabled:hover:bg-frost disabled:hover:text-ink transition"
          >
            <ChevronLeft className="w-5 h-5" /> Prev
          </button>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {state.episodes.map((ep, idx) => {
              const isCurrent =
                (state.episode == null && idx === currentIdx) ||
                ep.episode === state.episode;
              return (
                <button
                  key={`${ep.season ?? 1}-${ep.episode ?? idx}`}
                  onClick={() => goTo(ep)}
                  className={cn(
                    'shrink-0 w-10 h-10 rounded-lg text-sm font-semibold transition-colors',
                    isCurrent
                      ? 'bg-indigo text-indigo-foreground'
                      : 'bg-frost text-ink hover:bg-indigo/20',
                  )}
                >
                  {ep.episode || ep.number || idx + 1}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => goTo(nextEp)}
            disabled={!nextEp}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-frost text-ink text-sm font-semibold hover:bg-indigo hover:text-indigo-foreground disabled:opacity-30 disabled:hover:bg-frost disabled:hover:text-ink transition"
          >
            Next <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default PlayerAlternative;
