import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, ArrowLeft, Star } from 'lucide-react';
import { api } from '../services';
import EpisodeList from '../components/EpisodeList';
import Loading from '../components/Loading';
import { pickImage, pickTitle, pickSynopsis, pickPlayerUrl, pickCastNames, pickEpisodes } from '../lib/utils';
import { useTranslation } from '../lib/i18n';

const flattenGenres = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.flatMap((entry) => flattenGenres(entry));
  if (typeof value === 'string') return value.split(',').map((s) => s.trim()).filter(Boolean);
  if (typeof value === 'object') return flattenGenres(Object.values(value));
  return [];
};

const getGenreList = (value) => Array.from(new Set(flattenGenres(value)));

const Detail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const t = useTranslation();

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      const response = await api.getDetail(slug);
      if (response.success) {
        const d = response.data;
        if (d.code && String(d.code).startsWith('comic:')) {
          navigate(`/comic/${encodeURIComponent(d.code)}`, { replace: true });
          return;
        }
        setDetail(d);
      }
      setLoading(false);
    };
    fetchDetail();
  }, [slug, navigate]);

  if (loading) return <Loading />;

  if (!detail) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="font-display text-3xl neon-text">Konten tidak ditemukan</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-5 px-5 py-2 rounded-md bg-indigo text-indigo-foreground font-semibold hover:opacity-90 transition"
          >
            {t('backText')}
          </button>
        </div>
      </div>
    );
  }

  const playerUrl = pickPlayerUrl(detail);
  const title = pickTitle(detail);
  const image = pickImage(detail);
  const synopsis = pickSynopsis(detail);
  const rating = detail.rating ?? detail.rate ?? detail.rating_score;
  const year = detail.year ?? detail.release_year ?? detail.release ?? 'Unknown';
  const country = detail.country ?? detail.region ?? 'Global';
  const castSource = detail.cast ?? detail.actors ?? detail.pemeran ?? detail.castList ?? [];
  const normalizedCastSource = Array.isArray(castSource)
    ? castSource
    : typeof castSource === 'string' ? [castSource]
    : castSource && typeof castSource === 'object' ? Object.values(castSource) : [];
  const castList = pickCastNames(normalizedCastSource);
  const genreList = getGenreList(detail.genres ?? detail.genre ?? []);
  const episodes = pickEpisodes(detail);
  const isSeries = episodes.length > 0;
  const hasPlayerUrl = Boolean(playerUrl);
  const detailPathParam = detail.detailPath || detail.slug || detail.id;

  const handlePlayMovie = () => {
    if (!playerUrl) return;
    const params = new URLSearchParams();
    params.set('url', playerUrl);
    if (detailPathParam) params.set('detailPath', detailPathParam);
    navigate(`/player?${params.toString()}`);
  };

  const handleEpisodeSelect = (episode) => {
    const episodeUrl = pickPlayerUrl(episode);
    if (!episodeUrl) return;
    const params = new URLSearchParams();
    params.set('url', episodeUrl);
    if (detailPathParam) params.set('detailPath', detailPathParam);
    if (episode.season) params.set('season', episode.season);
    if (episode.episode) params.set('episode', episode.episode);
    navigate(`/player?${params.toString()}`);
  };

  return (
    <div className="bg-snow">
      {/* Backdrop */}
      <div className="relative h-[280px] md:h-[380px] overflow-hidden">
        <img
          src={detail.backdrop || image || 'https://picsum.photos/seed/backdrop/1280/720'}
          alt={title}
          className="w-full h-full object-cover opacity-40 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-snow via-snow/60 to-transparent" />
        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-start pt-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-snow/80 text-ink border border-ink/20 font-semibold text-sm hover:bg-frost transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t('backText')}</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 md:-mt-40 relative z-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Poster */}
          <div className="lg:col-span-1">
            <div className="rounded-xl overflow-hidden neon-card max-w-xs mx-auto lg:mx-0">
              <img
                src={image || 'https://picsum.photos/seed/poster/600/900'}
                alt={title}
                className="w-full"
              />
            </div>
            <div className="mt-4 rounded-lg bg-frost p-4 max-w-xs mx-auto lg:mx-0 space-y-2 text-sm">
              <div className="flex items-center justify-between border-b border-ink/10 pb-2">
                <span className="text-muted">Rating</span>
                <span className="font-semibold flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber" fill="currentColor" /> {rating ?? 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-ink/10 pb-2">
                <span className="text-muted">Tahun</span>
                <span className="font-semibold tabular-nums">{year}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Region</span>
                <span className="font-semibold">{country}</span>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-2">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mb-3 ${
              isSeries ? 'bg-sakura text-sakura-foreground' : 'bg-indigo text-indigo-foreground'
            }`}>
              {isSeries ? 'Series' : 'Movie'}
            </span>

            <h1 className="font-display text-4xl md:text-6xl tracking-wide leading-tight text-ink mb-4">
              {title}
            </h1>

            {genreList.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {genreList.map((genre, index) => (
                  <span key={`${genre}-${index}`} className="px-2.5 py-1 rounded-full bg-frost text-ink text-xs font-medium">
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <div className="mb-8">
              <h2 className="flex items-center gap-2 font-display text-xl tracking-wide mb-2 text-ink">
                <span className="w-1.5 h-5 bg-sakura rounded-sm" /> Sinopsis
              </h2>
              <p className="text-sm leading-relaxed text-ink/80">
                {synopsis || 'Sinopsis belum tersedia.'}
              </p>
            </div>

            {castList.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Pemeran</h3>
                <p className="text-sm font-medium text-ink">{castList.join(' • ')}</p>
              </div>
            )}

            {hasPlayerUrl && !isSeries && (
              <button
                onClick={handlePlayMovie}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-md bg-indigo text-indigo-foreground font-semibold text-lg hover:opacity-90 transition active:scale-[0.98] shadow-sm"
              >
                <Play className="w-6 h-6" fill="currentColor" />
                {t('watchNow')}
              </button>
            )}

            {isSeries && (
              <div className="mt-10">
                <h2 className="font-display text-2xl tracking-wide mb-4 text-ink">Pilih Episode</h2>
                <EpisodeList episodes={episodes} onEpisodeSelect={handleEpisodeSelect} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Detail;
