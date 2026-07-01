import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services';
import MovieCard from '../components/MovieCard';
import Loading from '../components/Loading';
import { pickDetailPath } from '../lib/utils';

const COMIC_FILTERS = [
  { key: '', label: 'All' },
  { key: 'manga', label: 'Manga' },
  { key: 'manhwa', label: 'Manhwa' },
  { key: 'manhua', label: 'Manhua' },
  { key: 'adult', label: 'Adult' },
];

const CategoryPage = ({ config }) => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [comicType, setComicType] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState([]);
  const { action, title, subtitle, icon: Icon } = config || {};
  const isComic = action === 'komik';
  const isAnimeOrDonghua = action === 'anime' || action === 'donghua';

  useEffect(() => {
    if (!isAnimeOrDonghua && !isComic) return;
    const kind = isComic ? 'komik' : action;
    api.getGenres(kind).then((res) => {
      const data = res?.data ?? res ?? [];
      setGenres(Array.isArray(data) ? data : []);
    });
  }, [action, isAnimeOrDonghua, isComic]);

  useEffect(() => {
    if (isComic) { setPage(1); setSelectedGenre(''); }
  }, [comicType, isComic]);

  useEffect(() => { setPage(1); }, [selectedGenre]);

  useEffect(() => {
    if (!action) return;
    const fetchData = async () => {
      setLoading(true);
      let response;
      if (isComic) {
        response = await api.getComics(page, comicType);
      } else if (isAnimeOrDonghua) {
        const apiFn = action === 'anime' ? api.getAnimeLatest : api.getDonghuaLatest;
        response = await apiFn(page);
        if (selectedGenre) {
          response.data = response.data.filter((item) =>
            item.genres?.some((g) => g.slug === selectedGenre || g === selectedGenre),
          );
        }
      } else {
        response = await api.getCategory(action, page);
      }
      if (response.success) setItems(response.data);
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    fetchData();
  }, [action, page, comicType, selectedGenre, isComic, isAnimeOrDonghua]);

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-snow">
        <p className="font-display text-2xl neon-text">Kategori tidak ditemukan.</p>
      </div>
    );
  }

  if (loading) return <Loading />;

  return (
    <div className="py-8 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        {Icon && (
          <span className="w-12 h-12 rounded-lg bg-indigo text-indigo-foreground flex items-center justify-center">
            <Icon className="w-6 h-6" />
          </span>
        )}
        <div>
          <h1 className="font-display text-4xl md:text-5xl tracking-wide neon-text">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
      </div>

      {isComic && (
        <div className="mb-8 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {COMIC_FILTERS.map((f) => (
              <button
                key={f.key || 'all'}
                onClick={() => setComicType(f.key)}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${
                  comicType === f.key ? 'bg-indigo text-indigo-foreground' : 'bg-frost text-ink hover:opacity-80'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {genres.length > 0 && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-semibold uppercase text-muted">Genre</span>
              <button
                onClick={() => setSelectedGenre('')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
                  !selectedGenre ? 'bg-ink text-snow' : 'bg-frost text-ink hover:opacity-80'
                }`}
              >
                All
              </button>
              {genres.slice(0, 18).map((g) => (
                <button
                  key={g.slug}
                  onClick={() => setSelectedGenre(g.slug)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
                    selectedGenre === g.slug ? 'bg-ink text-snow' : 'bg-frost text-ink hover:opacity-80'
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {isAnimeOrDonghua && genres.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold uppercase text-muted">Genre</span>
          <button
            onClick={() => setSelectedGenre('')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              !selectedGenre ? 'bg-ink text-snow' : 'bg-frost text-ink hover:opacity-80'
            }`}
          >
            All
          </button>
          {genres.map((g) => (
            <button
              key={g.slug}
              onClick={() => setSelectedGenre(g.slug)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedGenre === g.slug ? 'bg-ink text-snow' : 'bg-frost text-ink hover:opacity-80'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      )}

      {items.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-10">
            {items.map((item, idx) => (
              <MovieCard key={pickDetailPath(item) || `${item.id ?? idx}-${idx}`} movie={item} />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 pt-8 border-t border-ink/10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-1 px-5 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-indigo hover:text-indigo-foreground disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-5 h-5" /> Prev
            </button>
            <span className="px-4 py-2 rounded-md bg-indigo text-indigo-foreground font-semibold tabular-nums">
              Hal. {page}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={items.length === 0}
              className="inline-flex items-center gap-1 px-5 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-indigo hover:text-indigo-foreground disabled:opacity-40 transition"
            >
              Next <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </>
      ) : (
        <div className="text-center py-24">
          <p className="font-display text-3xl neon-text">Kosong</p>
          <p className="mt-2 text-sm text-muted">Belum ada konten untuk kategori ini.</p>
        </div>
      )}
    </div>
  );
};

export default CategoryPage;
