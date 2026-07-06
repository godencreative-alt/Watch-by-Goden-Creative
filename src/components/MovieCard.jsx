import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Play, Film } from 'lucide-react';
import { pickDetailPath, pickImage, pickTitle } from '../lib/utils';

const MovieCard = ({ movie }) => {
  const [imgError, setImgError] = useState(false);
  const imageSrc = pickImage(movie);
  const title = pickTitle(movie);
  const isComic = Boolean(movie.comicType || String(movie.code || '').startsWith('comic:'));
  const detailSlug = isComic ? (movie.code || pickDetailPath(movie)) : pickDetailPath(movie);
  const detailLink = detailSlug ? `${isComic ? '/comic' : '/detail'}/${encodeURIComponent(detailSlug)}` : '/';
  const releaseYear = movie.year ?? movie.release_year ?? movie.release ?? movie.pub_year;
  const rating = movie.rating ?? movie.rate ?? movie.rating_score;
  const badgeType = movie.comicType
    ? movie.comicType
    : movie.type ?? (movie.episodes && movie.episodes.length ? 'series' : 'movie');
  const isComicBadge = Boolean(movie.comicType);

  return (
    <Link to={detailLink} className="group block">
      {/* gradient-border card (indigo→sakura); hover → solid sakura + lift */}
      <div className="neon-card rounded-lg overflow-hidden">
        <div className="relative">
          <div className="relative aspect-[2/3] overflow-hidden bg-frost">
            {!imgError ? (
              <img
                src={imageSrc || 'https://picsum.photos/seed/placeholder/400/600'}
                alt={title}
                onError={() => setImgError(true)}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-frost text-muted">
                <Film className="w-10 h-10 mb-2" strokeWidth={1.5} />
                <span className="text-[10px] font-medium">No image</span>
              </div>
            )}

            {/* hover play overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-ink/0 group-hover:bg-ink/30 transition-colors duration-300">
              <span className="w-12 h-12 rounded-full bg-sakura text-sakura-foreground flex items-center justify-center scale-0 group-hover:scale-100 transition-transform duration-300 shadow-lg">
                <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
              </span>
            </div>

            {/* type badge */}
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-indigo text-indigo-foreground shadow-sm">
              {isComicBadge ? badgeType : badgeType === 'movie' ? 'Movie' : 'Series'}
            </span>

            {/* rating */}
            {rating && (
              <span className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-snow/90 text-ink text-[11px] font-semibold shadow-sm">
                <Star className="w-3 h-3 text-amber" fill="currentColor" />
                {rating}
              </span>
            )}
          </div>

          <div className="p-2.5">
            <h3 className="font-medium text-sm leading-snug line-clamp-2 text-ink group-hover:text-indigo transition-colors">
              {title}
            </h3>
            {releaseYear && (
              <p className="mt-1 text-[11px] text-muted tabular-nums">{releaseYear}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
