import MovieCard from './MovieCard';
import Loading from './Loading';
import { pickDetailPath } from '../lib/utils';

const MovieGrid = ({ movies, loading }) => {
  if (loading) return <Loading />;

  if (!movies || movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
        <div className="text-6xl mb-4">🍿</div>
        <h2 className="font-display text-3xl tracking-wide neon-text">Belum ada konten</h2>
        <p className="mt-2 text-sm text-muted">Coba kategori atau kata kunci lain.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 p-1">
      {movies.map((movie, index) => {
        const key = pickDetailPath(movie) || `${movie.id ?? movie.pid ?? index}`;
        return <MovieCard key={key} movie={movie} />;
      })}
    </div>
  );
};

export default MovieGrid;
