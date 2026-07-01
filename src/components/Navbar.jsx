import { useMemo, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Film, Tv, TrendingUp, Home as HomeIcon, Menu, X, Moon, Sun, Globe } from 'lucide-react';
import { cn } from '../lib/utils';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTranslation } from '../lib/i18n';
import { CATEGORY_PAGES } from '../data/categoryConfig';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage } = useLanguage();
  const t = useTranslation();

  const menuItems = [
    { nameKey: 'home', path: '/', icon: HomeIcon },
    { nameKey: 'movies', path: '/movies', icon: Film },
    { nameKey: 'series', path: '/series', icon: Tv },
    { nameKey: 'trending', path: '/trending', icon: TrendingUp },
  ];

  const selectedGenrePath = useMemo(
    () => CATEGORY_PAGES.find((config) => config.path === location.pathname)?.path ?? '',
    [location.pathname],
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  const handleGenreChange = (event) => {
    const targetPath = event.target.value;
    if (targetPath) {
      navigate(targetPath);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-snow/85 backdrop-blur-md border-b border-ink/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-[72px] gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <span className="w-9 h-9 rounded-lg bg-indigo text-indigo-foreground flex items-center justify-center group-hover:rotate-6 transition-transform">
              <Film className="w-5 h-5" />
            </span>
            <span className="font-display text-xl md:text-2xl tracking-wide neon-text leading-none">
              WATCH <span className="text-xs font-normal text-muted">by GODEN CREATIVE</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive ? 'bg-indigo text-indigo-foreground' : 'text-ink hover:bg-frost',
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{t(item.nameKey)}</span>
                </Link>
              );
            })}
            <select
              value={selectedGenrePath}
              onChange={handleGenreChange}
              className="ml-2 bg-frost text-ink text-xs font-medium px-3 py-2 rounded-md outline-none cursor-pointer hover:opacity-80"
            >
              <option value="">{t('selectGenre')}</option>
              {CATEGORY_PAGES.map((config) => (
                <option key={config.key} value={config.path}>
                  {config.name}
                </option>
              ))}
            </select>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <form onSubmit={handleSearch} className="hidden md:flex items-center bg-frost rounded-md px-3 py-1.5">
              <Search className="w-4 h-4 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-28 xl:w-44 ml-2 bg-transparent text-sm outline-none text-ink placeholder:text-muted"
              />
            </form>

            <div className="hidden lg:flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                aria-label="Toggle language"
                className="px-2.5 py-1.5 rounded-md text-xs font-bold bg-frost text-ink hover:opacity-80"
              >
                {language.toUpperCase()}
              </button>
              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2 rounded-md bg-frost text-ink hover:opacity-80"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Menu"
              className="lg:hidden p-2 rounded-md bg-indigo text-indigo-foreground"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-ink/10 bg-snow max-h-[calc(100vh-64px)] overflow-y-auto">
          <div className="p-4 space-y-4">
            <form onSubmit={handleSearch} className="flex items-center bg-frost rounded-md px-3 py-2.5">
              <Search className="w-4 h-4 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 ml-2 bg-transparent text-sm outline-none text-ink placeholder:text-muted"
                placeholder={t('searchPlaceholder')}
              />
            </form>

            <div className="flex gap-2">
              <button onClick={toggleLanguage} className="flex-1 flex items-center justify-center gap-2 bg-frost text-ink py-2.5 rounded-md text-xs font-bold uppercase">
                <Globe className="w-4 h-4" /> {language.toUpperCase()}
              </button>
              <button onClick={toggleTheme} className="flex-1 flex items-center justify-center gap-2 bg-frost text-ink py-2.5 rounded-md text-xs font-bold uppercase">
                {theme === 'dark' ? <><Sun className="w-4 h-4" /> Light</> : <><Moon className="w-4 h-4" /> Dark</>}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center justify-center gap-2 p-3 rounded-md text-sm font-medium transition-colors',
                      isActive ? 'bg-indigo text-indigo-foreground' : 'bg-frost text-ink',
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {t(item.nameKey)}
                  </Link>
                );
              })}
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Browse</p>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORY_PAGES.map((config) => (
                  <Link
                    key={config.key}
                    to={config.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      'py-2 text-center rounded-md text-xs font-medium',
                      location.pathname === config.path ? 'bg-sakura text-sakura-foreground' : 'bg-frost text-ink',
                    )}
                  >
                    {config.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
