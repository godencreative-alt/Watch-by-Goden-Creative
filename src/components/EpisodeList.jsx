import { Play } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '../lib/utils';

const ensureNumber = (value, fallback = null) => {
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return fallback;
};

const pickEpisodeLabel = (episode, fallbackIndex) => {
  const fields = ['title', 'name', 'label', 'description'];
  for (const field of fields) {
    const value = episode?.[field];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
  }
  const number = episode?.episode ?? episode?.number ?? episode?.episodeNumber ?? fallbackIndex + 1;
  return `Episode ${typeof number === 'number' ? number : fallbackIndex + 1}`;
};

const pickSeasonKey = (episode) => {
  const seasonValue = episode?.season ?? episode?.seasonNumber ?? episode?.season_id;
  return ensureNumber(seasonValue, 1);
};

const EpisodeList = ({ episodes, onEpisodeSelect }) => {
  const [selectedSeason, setSelectedSeason] = useState(1);

  const seasons = useMemo(() => {
    if (!Array.isArray(episodes)) return {};
    return episodes.reduce((acc, episode) => {
      const seasonKey = pickSeasonKey(episode);
      if (!acc[seasonKey]) acc[seasonKey] = [];
      acc[seasonKey].push(episode);
      return acc;
    }, {});
  }, [episodes]);

  const seasonNumbers = useMemo(() => {
    const numbers = Object.keys(seasons).map(Number).filter(Boolean);
    return numbers.length ? numbers.sort((a, b) => a - b) : [];
  }, [seasons]);

  useEffect(() => {
    if (!seasonNumbers.length) return;
    if (!seasonNumbers.includes(selectedSeason)) setSelectedSeason(seasonNumbers[0]);
  }, [seasonNumbers, selectedSeason]);

  const activeSeason = seasonNumbers.includes(selectedSeason) ? selectedSeason : seasonNumbers[0];
  const currentSeasonEpisodes = seasons[activeSeason] || [];

  return (
    <div className="space-y-5">
      {seasonNumbers.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {seasonNumbers.map((season) => {
            const isActive = selectedSeason === season;
            return (
              <button
                key={season}
                onClick={() => setSelectedSeason(season)}
                className={cn(
                  'px-4 py-1.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-indigo text-indigo-foreground'
                    : 'bg-frost text-ink hover:opacity-80',
                )}
              >
                Season {season}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {currentSeasonEpisodes.map((episode, episodeIndex) => {
          const badgeNumber = ensureNumber(
            episode.episode ?? episode.number ?? episode.episodeNumber,
            episodeIndex + 1,
          );
          const episodePayload = { ...episode, season: activeSeason, episode: badgeNumber };
          return (
            <button
              key={`${activeSeason}-${badgeNumber}-${episodeIndex}`}
              onClick={() => onEpisodeSelect(episodePayload)}
              className="group flex items-center gap-3 p-3 rounded-lg bg-frost text-left hover:bg-indigo hover:text-indigo-foreground transition-colors"
            >
              <span className="w-10 h-10 rounded-md bg-indigo text-indigo-foreground flex items-center justify-center flex-shrink-0 group-hover:bg-snow group-hover:text-indigo transition-colors">
                <Play className="w-5 h-5" fill="currentColor" />
              </span>
              <div className="flex-1 overflow-hidden">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted group-hover:text-indigo-foreground/70 tabular-nums">
                  EP {badgeNumber}
                </p>
                <h4 className="text-sm font-medium leading-snug line-clamp-2">
                  {pickEpisodeLabel(episode, episodeIndex)}
                </h4>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default EpisodeList;
