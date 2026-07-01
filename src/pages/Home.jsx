import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Flame, Sparkles } from 'lucide-react';
import { api } from '../services';
import Hero from '../components/Hero';
import MovieCard from '../components/MovieCard';
import { MovieGridSkeleton } from '../components/ui/Skeleton';
import { useTranslation } from '../lib/i18n';

const TABS = [
  { key: 'anime', label: 'Anime', fetch: (p) => api.getAnimeLatest(p) },
  { key: 'donghua', label: 'Donghua', fetch: (p) => api.getDonghuaLatest(p) },
  { key: 'komik', label: 'Komik', fetch: (p) => api.getComics(p) },
];

const Home = () => {
  const [homeData, setHomeData] = useState([]);
  const [trending, setTrending] = useState([]);
  const [tab, setTab] = useState('anime');
  const [tabData, setTabData] = useState([]);
  const [loading, setLoading] = useState(true);
  const t = useTranslation();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [homeRes, trendingRes] = await Promise.all([
        api.getAnimeLatest(),
        api.getDonghuaPopular(),
      ]);
      if (homeRes.success) setHomeData(homeRes.data);
      if (trendingRes.success) setTrending(trendingRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    const active = TABS.find((x) => x.key === tab);
    if (!active) return;
    active.fetch(1).then((res) => {
      if (res.success) setTabData(res.data);
    });
  }, [tab]);

  if (loading) {
    return (
      <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="h-[420px] md:h-[560px] rounded-xl bg-frost animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 w-48 bg-frost animate-pulse rounded" />
          <MovieGridSkeleton count={6} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-snow">
      {homeData.length > 0 && <Hero movie={homeData[0]} />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Trending rail */}
        {trending.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 font-display text-2xl md:text-3xl tracking-wide text-ink">
                <Flame className="w-6 h-6 text-sakura" />
                {t('trendingNow')}
              </h2>
              <Link to="/trending" className="flex items-center gap-1 text-sm font-medium text-indigo hover:gap-2 transition-all">
                {t('seeAll')} <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
              {trending.slice(0, 12).map((movie, idx) => (
                <div key={pickKey(movie, idx)} className="w-[140px] sm:w-[160px] shrink-0">
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Segmented tabs */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="w-6 h-6 text-indigo" />
            <div className="inline-flex p-1 rounded-lg bg-frost">
              {TABS.map((x) => (
                <button
                  key={x.key}
                  onClick={() => setTab(x.key)}
                  className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${
                    tab === x.key ? 'bg-indigo text-indigo-foreground' : 'text-ink hover:opacity-70'
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {tabData.slice(0, 18).map((movie, idx) => (
              <MovieCard key={pickKey(movie, idx)} movie={movie} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const pickKey = (movie, idx) => {
  const dp = movie.detailPath || movie.slug || movie.id || movie.code;
  return dp || `${idx}`;
};

export default Home;
