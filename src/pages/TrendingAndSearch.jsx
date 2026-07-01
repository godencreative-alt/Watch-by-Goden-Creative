import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flame, Search as SearchIcon } from 'lucide-react';
import { api } from '../services';
import MovieCard from '../components/MovieCard';
import Loading from '../components/Loading';
import { useTranslation } from '../lib/i18n';
import { pickDetailPath } from '../lib/utils';

export const Trending = () => {
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const t = useTranslation();

  useEffect(() => {
    const fetchTrending = async () => {
      setLoading(true);
      const response = await api.getDonghuaPopular();
      if (response.success) setTrending(response.data);
      setLoading(false);
    };
    fetchTrending();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="bg-snow min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center gap-3">
          <span className="w-12 h-12 rounded-lg bg-sakura text-sakura-foreground flex items-center justify-center">
            <Flame className="w-6 h-6" />
          </span>
          <h1 className="font-display text-3xl md:text-5xl tracking-wide neon-text">{t('trendingNow')}</h1>
        </div>

        {trending.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {trending.map((movie, idx) => (
              <MovieCard key={pickDetailPath(movie) || `${movie.id ?? movie.pid ?? idx}-${idx}`} movie={movie} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="font-display text-2xl neon-text">Belum ada trending</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) { setResults([]); setLoading(false); return; }
      setLoading(true);
      const response = await api.search(query);
      if (response.success) setResults(response.data);
      setLoading(false);
    };
    fetchResults();
  }, [query]);

  if (loading) return <Loading />;

  return (
    <div className="bg-snow min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center gap-3">
          <span className="w-12 h-12 rounded-lg bg-indigo text-indigo-foreground flex items-center justify-center">
            <SearchIcon className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-3xl md:text-5xl tracking-wide neon-text">Pencarian</h1>
            {query && <p className="mt-1 text-sm text-muted">"{query}"</p>}
          </div>
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {results.map((movie, idx) => (
              <MovieCard key={pickDetailPath(movie) || `${movie.id ?? movie.pid ?? idx}-${idx}`} movie={movie} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <p className="font-display text-2xl neon-text">Tidak ditemukan</p>
            <p className="mt-2 text-sm text-muted">
              {query ? `Tidak ada hasil untuk "${query}".` : 'Ketik sesuatu untuk mencari.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
