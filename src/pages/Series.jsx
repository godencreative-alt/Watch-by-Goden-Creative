import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Tv } from 'lucide-react';
import { api } from '../services';
import MovieCard from '../components/MovieCard';
import Loading from '../components/Loading';
import { pickDetailPath } from '../lib/utils';

const FILTERS = [
  { key: 'latest', label: 'Latest' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'completed', label: 'Completed' },
  { key: 'popular', label: 'Popular' },
];

const FILTER_FN = {
  latest: api.getDonghuaLatest,
  ongoing: api.getDonghuaOngoing,
  completed: api.getDonghuaCompleted,
  popular: api.getDonghuaPopular,
  movie: api.getDonghuaMovie,
  serial: api.getDonghuaSerial,
};

const Series = () => {
  const [series, setSeries] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('latest');

  useEffect(() => { setPage(1); }, [filter]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const fn = FILTER_FN[filter] || api.getDonghuaLatest;
      const r = await fn(page);
      if (r.success) setSeries(r.data);
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    fetchData();
  }, [page, filter]);

  if (loading) return <Loading />;

  return (
    <div className="py-8 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <span className="w-10 h-10 rounded-lg bg-sakura text-sakura-foreground flex items-center justify-center">
          <Tv className="w-5 h-5" />
        </span>
        <div>
          <h1 className="font-display text-4xl md:text-5xl tracking-wide neon-text">Donghua</h1>
          <p className="mt-1 text-sm text-muted">Animasi Tiongkok pilihan.</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${
              filter === f.key ? 'bg-sakura text-sakura-foreground' : 'bg-frost text-ink hover:opacity-80'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {series.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-10">
            {series.map((item, idx) => (
              <MovieCard key={pickDetailPath(item) || `${item.id ?? idx}-${idx}`} movie={item} />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 pt-8 border-t border-ink/10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-1 px-5 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-sakura hover:text-sakura-foreground disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-5 h-5" /> Prev
            </button>
            <span className="px-4 py-2 rounded-md bg-sakura text-sakura-foreground font-semibold tabular-nums">
              Hal. {page}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={series.length === 0}
              className="inline-flex items-center gap-1 px-5 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-sakura hover:text-sakura-foreground disabled:opacity-40 transition"
            >
              Next <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </>
      ) : (
        <div className="text-center py-24">
          <p className="font-display text-3xl neon-text">Kosong</p>
          <p className="mt-2 text-sm text-muted">Tidak ada donghua di bagian ini.</p>
        </div>
      )}
    </div>
  );
};

export default Series;
