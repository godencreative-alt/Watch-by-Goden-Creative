import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services';
import MovieCard from '../components/MovieCard';
import Loading from '../components/Loading';
import { pickDetailPath } from '../lib/utils';

const FILTERS = [
  { key: 'latest', label: 'Latest' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'completed', label: 'Completed' },
  { key: 'popular', label: 'Popular' },
  { key: 'movie', label: 'Movie' },
];

const FILTER_FN = {
  latest: api.getAnimeLatest,
  ongoing: api.getAnimeOngoing,
  completed: api.getAnimeCompleted,
  popular: api.getAnimePopular,
  movie: api.getAnimeMovie,
  serial: api.getAnimeSerial,
};

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('latest');

  useEffect(() => { setPage(1); }, [filter]);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      const fn = FILTER_FN[filter] || api.getAnimeLatest;
      const r = await fn(page);
      if (r.success) setMovies(r.data);
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    fetchMovies();
  }, [page, filter]);

  if (loading) return <Loading />;

  return (
    <div className="py-8 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-4xl md:text-5xl tracking-wide neon-text">Anime</h1>
        <p className="mt-1 text-sm text-muted">Jelajahi anime terbaru dan terlengkap.</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${
              filter === f.key ? 'bg-indigo text-indigo-foreground' : 'bg-frost text-ink hover:opacity-80'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {movies.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-10">
            {movies.map((movie, idx) => (
              <MovieCard key={pickDetailPath(movie) || `${movie.id ?? idx}-${idx}`} movie={movie} />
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
              disabled={movies.length === 0}
              className="inline-flex items-center gap-1 px-5 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-indigo hover:text-indigo-foreground disabled:opacity-40 transition"
            >
              Next <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </>
      ) : (
        <div className="text-center py-24">
          <p className="font-display text-3xl neon-text">Kosong</p>
          <p className="mt-2 text-sm text-muted">Tidak ada anime di bagian ini.</p>
        </div>
      )}
    </div>
  );
};

export default Movies;
