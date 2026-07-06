import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, ChevronDown } from 'lucide-react';
import { api } from '../services';
import ComicReader from '../components/players/ComicReader';
import Loading from '../components/Loading';
import { useTranslation } from '../lib/i18n';

const ComicDetail = () => {
  const params = useParams();
  const splat = params['*'] || '';
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [activeChapter, setActiveChapter] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const t = useTranslation();

  const code = decodeURIComponent(splat);

  useEffect(() => {
    if (!code) return;
    const fetchComic = async () => {
      setLoading(true);
      const resp = await api.getComicDetail(code);
      if (resp.success) {
        setDetail(resp.data);
        const chs = resp.data.chapters || [];
        if (chs.length) {
          setActiveChapter(chs[0].chapter);
          setPages(chs[0].pages.map((p) => p.url));
        }
      }
      setLoading(false);
    };
    fetchComic();
  }, [code]);

  const handleChapterChange = (e) => {
    const ch = e.target.value;
    setActiveChapter(ch);
    const found = detail?.chapters?.find((c) => c.chapter === ch);
    if (found) setPages(found.pages.map((p) => p.url));
  };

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

  const title = detail.title || detail.code || 'Komik';
  const synopsis = detail.synopsis || detail.description || 'Sinopsis belum tersedia.';
  const thumbUrl = detail.posterUrl || detail.thumbnail || detail.cover_url || null;
  const chapters = detail.chapters || [];
  const allPages = chapters.reduce((sum, ch) => sum + (ch.pages?.length || 0), 0);
  const comicType = detail.comicType || null;
  const genres = Array.isArray(detail.genres) ? detail.genres : [];

  const chLabel = (name) => {
    const match = String(name).match(/chapter[-_]?(\d+)/i);
    return match ? `Chapter ${match[1]}` : String(name);
  };

  return (
    <div className="bg-snow pb-20">
      {/* Hero backdrop */}
      <div className="relative h-[260px] overflow-hidden">
        {thumbUrl && (
          <img src={thumbUrl} alt={title} className="w-full h-full object-cover opacity-30 blur-[2px] scale-105" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-snow via-snow/60 to-transparent" />
        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-start pt-20">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-snow/80 text-ink border border-ink/20 font-semibold text-sm hover:bg-frost transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t('backText')}</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-28 relative z-10">
        <div className="bg-frost rounded-xl p-6 md:p-10 mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full bg-indigo text-indigo-foreground text-xs font-bold uppercase">Komik</span>
            {comicType && (
              <span className="px-3 py-1 rounded-full bg-sakura text-sakura-foreground text-xs font-bold uppercase">{comicType}</span>
            )}
          </div>

          <h1 className="font-display text-4xl md:text-6xl tracking-wide leading-tight text-ink mb-4">{title}</h1>

          {genres.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {genres.map((g, i) => (
                <span key={`${g}-${i}`} className="px-2.5 py-1 rounded-full bg-snow text-ink text-xs font-medium">
                  {typeof g === 'string' ? g : g.name}
                </span>
              ))}
            </div>
          )}

          <div className="mb-6">
            <h2 className="flex items-center gap-2 font-display text-lg tracking-wide mb-2 text-ink">
              <span className="w-1.5 h-5 bg-sakura rounded-sm" /> Sinopsis
            </h2>
            <p className="text-sm leading-relaxed text-ink/80">{synopsis}</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo text-indigo-foreground text-sm font-semibold">
            <BookOpen className="w-5 h-5" />
            <span>{chapters.length} Chapter · {allPages} Halaman</span>
          </div>
        </div>

        {chapters.length > 0 && (
          <div className="bg-ink rounded-xl overflow-hidden mb-8">
            <div className="px-5 py-4 border-b border-ink/20 flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-indigo" />
              <h2 className="text-base font-semibold text-snow">Reader</h2>
            </div>
            <div className="px-5 py-3 flex items-center gap-3 bg-frost/10 border-b border-ink/10">
              <select
                value={activeChapter || ''}
                onChange={handleChapterChange}
                className="bg-frost text-ink text-sm font-medium px-4 py-2 rounded-md outline-none cursor-pointer appearance-none border border-ink/20"
              >
                {chapters.map((ch) => (
                  <option key={ch.chapter} value={ch.chapter}>
                    {chLabel(ch.chapter)} ({ch.pages?.length || 0} hlm)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-muted" />
              <span className="text-xs text-muted">
                {activeChapter ? chLabel(activeChapter) : '-'} · {pages.length} halaman
              </span>
            </div>
            <ComicReader pages={pages} />
          </div>
        )}

        {!chapters.length && (
          <div className="rounded-xl bg-frost p-10 text-center">
            <p className="font-display text-xl text-ink">Belum ada chapter tersedia</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComicDetail;
