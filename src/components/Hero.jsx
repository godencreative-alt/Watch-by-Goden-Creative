import { Play, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { pickDetailPath, pickImage, pickTitle } from '../lib/utils';
import { useTranslation } from '../lib/i18n';

const Hero = ({ movie }) => {
  if (!movie) return null;

  const title = pickTitle(movie);
  const image = pickImage(movie);
  const detailSlug = pickDetailPath(movie);
  const detailLink = detailSlug ? `/detail/${detailSlug}` : '/';
  const rating = movie.rating ?? movie.rate ?? movie.rating_score;
  const year = movie.year ?? movie.release_year ?? movie.release;
  const badgeType = movie.type ?? (movie.episodes && movie.episodes.length ? 'series' : 'movie');
  const t = useTranslation();

  return (
    <section className="relative h-[420px] md:h-[560px] lg:h-[640px] overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={image || 'https://picsum.photos/seed/hero/1280/720'}
          alt={title}
          className="w-full h-full object-cover"
        />
        {/* fade to page bg */}
        <div className="absolute inset-0 bg-gradient-to-r from-snow via-snow/80 to-transparent dark:from-snow dark:via-snow/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-snow via-transparent to-transparent" />
      </div>

      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
        <div className="max-w-2xl space-y-5 animate-fade-in">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sakura text-sakura-foreground text-xs font-bold uppercase tracking-wide shadow-sm">
            ★ Featured
          </span>

          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.95] text-ink">
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            {rating && (
              <span className="px-2.5 py-1 rounded-full bg-frost text-ink font-semibold flex items-center gap-1">
                <span className="text-amber">★</span> {rating}
              </span>
            )}
            {year && <span className="text-muted tabular-nums">{year}</span>}
            <span className="px-2.5 py-1 rounded-full bg-indigo text-indigo-foreground text-xs font-bold uppercase">
              {badgeType === 'movie' ? 'Movie' : 'Series'}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={detailLink}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-indigo text-indigo-foreground font-semibold hover:opacity-90 transition active:scale-[0.98] shadow-sm"
            >
              <Play className="w-5 h-5" fill="currentColor" />
              {t('watchNow')}
            </Link>
            <Link
              to={detailLink}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-snow/80 text-ink border border-ink/20 font-semibold hover:bg-frost transition active:scale-[0.98]"
            >
              <Info className="w-5 h-5" />
              {t('details')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
