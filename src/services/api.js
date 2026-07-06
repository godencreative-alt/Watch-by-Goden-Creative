// Klien API watch → GODENPG v2.
// Semua panggilan lewat path relatif /api/* ; nginx watch mem-proxy ke v2 (/v1/*)
// dan menyuntik header Authorization: Bearer server-side.

const safeGet = async (path) => {
  try {
    const res = await fetch(path, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error(`API error ${path}:`, error.message);
    return null;
  }
};

const listResult = (json, page = 1) => ({
  success: Boolean(json),
  data: json?.data ?? [],
  page: json?.page ?? page,
  total: json?.total,
});

// ── Anime ──
// category: 'latest' | 'popular' | 'ongoing' | 'completed'
const fetchAnime = async (category, page = 1) => {
  return listResult(await safeGet(`/api/anime/${category}?page=${page}`), page);
};

// ── Donghua ──
const fetchDonghua = async (category, page = 1) => {
  return listResult(await safeGet(`/api/donghua/${category}?page=${page}`), page);
};

// ── Komik ──
// type: 'manga' | 'manhwa' | 'manhua'
const fetchKomik = async (type, page = 1) => {
  return listResult(await safeGet(`/api/komik/${type}?page=${page}`), page);
};

// ── Komik (Generic) - calls manga by default if no type specified ──
const getComics = async (page = 1, type = 'manga') => {
  const comicType = type || 'manga';
  return listResult(await safeGet(`/api/komik/${comicType}?page=${page}`), page);
};

export const api = {
  // Beranda
  getHome: (page = 1) => fetchAnime('latest', page),

  // Anime
  getAnimeLatest: (page = 1) => fetchAnime('latest', page),
  getAnimeOngoing: (page = 1) => fetchAnime('ongoing', page),
  getAnimeCompleted: (page = 1) => fetchAnime('completed', page),
  getAnimePopular: (page = 1) => fetchAnime('popular', page),

  // Donghua
  getDonghuaLatest: (page = 1) => fetchDonghua('latest', page),
  getDonghuaPopular: (page = 1) => fetchDonghua('popular', page),

  // Komik
  getKomikManga: (page = 1) => fetchKomik('manga', page),
  getKomikManhwa: (page = 1) => fetchKomik('manhwa', page),
  getKomikManhua: (page = 1) => fetchKomik('manhua', page),
  getComics: (page = 1, type = 'manga') => getComics(page, type),

  // Legacy aliases
  getMovies: (page = 1) => fetchAnime('latest', page),
  getSeries: (page = 1) => fetchDonghua('latest', page),
  getTrending: (page = 1) => fetchDonghua('popular', page),

  // Komik types
  getKomikTypes: async () => {
    const json = await safeGet('/api/komik?types=true');
    return json?.data ?? [];
  },

  // Adult
  getAdultList: async (category = 'popular', page = 1) => {
    return listResult(await safeGet(`/api/adult/${category}?page=${page}`), page);
  },

  // ── Detail ──
  // Bare slug → try donghua, anime, komik in order
  getDetail: async (detailPath) => {
    if (!detailPath) return { success: false, data: null };
    const str = String(detailPath);
    
    if (str.startsWith('anime:')) {
      const json = await safeGet(`/api/anime/${encodeURIComponent(str)}`);
      return { success: Boolean(json?.data), data: json?.data ?? null };
    }
    
    if (str.startsWith('donghua:')) {
      const slug = str.slice(9);
      const json = await safeGet(`/api/donghua/${encodeURIComponent(slug)}`);
      return { success: Boolean(json?.data), data: json?.data ?? null };
    }
    
    if (str.startsWith('komik:')) {
      const json = await safeGet(`/api/komik/${encodeURIComponent(str)}`);
      return { success: Boolean(json?.data), data: json?.data ?? null };
    }
    
    // Bare slug (no prefix) → try each content type
    for (const [prefix, apiPath] of [['donghua', '/api/donghua/'], ['anime', '/api/anime/'], ['komik', '/api/komik/']]) {
      const json = await safeGet(`${apiPath}${encodeURIComponent(str)}`);
      if (json?.data) return { success: true, data: json.data, _prefix: prefix };
    }
    
    return { success: false, data: null };
  },

  // ── Comic Detail (MangaDex) ──
  getComicDetail: async (comicCode) => {
    if (!comicCode) return { success: false, data: null };
    const json = await safeGet(`/api/komik/${encodeURIComponent(comicCode)}`);
    return { success: Boolean(json?.data), data: json?.data ?? null };
  },

  // ── Search ──
  search: async (query, page = 1) => {
    if (!query) return { success: false, data: [], page };
    const json = await safeGet(`/api/search?q=${encodeURIComponent(query)}&page=${page}`);
    return listResult(json, page);
  },

  // ── Genres (for categories) ──
  getGenres: async (kind = 'anime') => {
    if (kind === 'komik') {
      const json = await safeGet('/api/komik?types=true');
      return json?.data ?? [];
    }
    const json = await safeGet(`/api/anime?genres=true`);  
    return json?.data ?? [];
  },

  // ── Category ──
  getCategory: async (action, page = 1) => {
    if (action === 'anime') return fetchAnime('latest', page);
    if (action === 'donghua') return fetchDonghua('latest', page);
    if (action === 'trending') return fetchDonghua('popular', page);
    return { success: false, data: [], page };
  },
};
