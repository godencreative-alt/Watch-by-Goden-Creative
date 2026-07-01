import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Movies from './pages/Movies';
import Series from './pages/Series';
import Detail from './pages/Detail';
import ComicDetail from './pages/ComicDetail';
import PlayerAlternative from './pages/PlayerAlternative';
import { Trending, Search } from './pages/TrendingAndSearch';
import CategoryPage from './pages/CategoryPage';
import AdultPage from './pages/AdultPage';
import AdultPlayer from './pages/AdultPlayer';
import { CATEGORY_PAGES } from './data/categoryConfig';
import ScrollToTop from './components/ScrollToTop';
import ScrollToTopButton from './components/ScrollToTopButton';
import { useTheme } from './contexts/ThemeContext';

function App() {
  const { theme } = useTheme();

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  return (
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen bg-snow text-ink transition-colors duration-200">
        <Navbar />
        <main className="flex-grow relative mt-16 md:mt-[72px] bg-snow transition-colors duration-200">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/series" element={<Series />} />
            <Route path="/trending" element={<Trending />} />
            <Route path="/search" element={<Search />} />
            <Route path="/adult" element={<AdultPage />} />
            <Route path="/adult/player" element={<AdultPlayer />} />
            {CATEGORY_PAGES.map((config) => (
              <Route key={config.key} path={config.path} element={<CategoryPage config={config} />} />
            ))}
            <Route path="/detail/:slug" element={<Detail />} />
            <Route path="/comic/*" element={<ComicDetail />} />
            <Route path="/player" element={<PlayerAlternative />} />
          </Routes>
        </main>
        <ScrollToTopButton />
        <Footer />
      </div>
    </Router>
  );
}

export default App;
