import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services';
import MovieCard from '../components/MovieCard';
import Loading from '../components/Loading';
import { pickDetailPath } from '../lib/utils';

const TABS = [
  { key: 'popular', label: 'Popular' },
  { key: 'latest', label: 'Latest' },
];

const AdultPage = () => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('popular');
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('adultVerified');
    if (stored === 'true') setVerified(true);
  }, []);

  useEffect(() => {
    if (!verified) return;
    const fetchData = async () => {
      setLoading(true);
      const r = await api.getAdultList(activeTab, page);
      if (r.success) setItems(r.data);
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    fetchData();
  }, [activeTab, page, verified]);

  if (!verified) {
    return (
      <div className="bg-snow min-h-screen flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-2xl bg-frost p-8 text-center space-y-6 border border-ink/10">
          <div className="w-16 h-16 rounded-full bg-sakura/10 flex items-center justify-center mx-auto">
            <span className="text-4xl">🔞</span>
          </div>
          <div>
            <h1 className="font-display text-3xl tracking-wide neon-text">Adult Zone</h1>
            <p className="mt-2 text-sm text-muted">Konten ini hanya untuk usia 21 tahun ke atas.</p>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => {
                sessionStorage.setItem('adultVerified', 'true');
                setVerified(true);
              }}
              className="w-full py-3 rounded-lg bg-sakura text-sakura-foreground font-bold hover:opacity-90 transition"
            >
              Saya berusia 21+
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="w-full py-3 rounded-lg bg-frost text-ink font-semibold border border-ink/10 hover:opacity-80 transition"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }


  if (loading) return <Loading />;

  return (
    <div className="bg-snow min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-display text-4xl md:text-5xl tracking-wide neon-text">🔞 Adult Zone</h1>
          <p className="mt-1 text-sm text-muted">21+ · Gunakan dengan bijak.</p>
        </div>

        <div className="mb-6 flex gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setPage(1); }}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${
                activeTab === tab.key ? 'bg-sakura text-sakura-foreground' : 'bg-frost text-ink hover:opacity-80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {items.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-10">
              {items.map((item, idx) => (
                <MovieCard key={pickDetailPath(item) || `adult-${item.id ?? idx}`} movie={item} />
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
                className="inline-flex items-center gap-1 px-5 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-sakura hover:text-sakura-foreground disabled:opacity-40 transition"
              >
                Next <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-24">
            <p className="font-display text-2xl neon-text">Kosong</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdultPage;
