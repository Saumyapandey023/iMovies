import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const SEAT_TIERS = [
  { name: 'SILVER (A–B)', rows: ['A', 'B'], extra: 0 },
  { name: 'GOLD (C–D)', rows: ['C', 'D'], extra: 50 },
  { name: 'PLATINUM (E–F)', rows: ['E', 'F'], extra: 100 },
];

export const SEATS_PER_ROW = 10;
export const AISLE_AFTER = [3, 7];

const BOLLYWOOD_TITLES = new Set([
  'shershaah',
  'yehjawaanihaideewani',
  'stree2',
  'chhaava',
  'jawan',
  'pathaan',
  '12thfail',
  'zindaginamilegidobara',
  '3idiots',
  'dhurandhar',
  'ramayana',
  'king',
  'loveandwar',
  'border2',
  'alpha',
  'toxic',
]);

const NEW_RELEASE_TITLES = new Set([
  'dhurandhar',
  'ramayana',
  'king',
  'loveandwar',
  'border2',
  'alpha',
  'toxic',
  'avengersdoomsday',
  'spidermanbrandnewday',
  'theodyssey',
]);

export const MOVIE_THUMBNAILS = {
  Shershaah: 'https://upload.wikimedia.org/wikipedia/en/9/91/Shershaah_film_poster.jpg',
  'Yeh Jawaani Hai Deewani':
    'https://upload.wikimedia.org/wikipedia/en/1/15/Yeh_Jawaani_Hai_Deewani_poster.jpg',
  'Stree 2': 'https://upload.wikimedia.org/wikipedia/en/a/a1/Stree_2_poster.jpg',
  Chhaava: 'https://upload.wikimedia.org/wikipedia/en/7/71/Chhaava_film_poster.jpg',
  Jawan: 'https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg',
  Pathaan: 'https://upload.wikimedia.org/wikipedia/en/c/c3/Pathaan_film_poster.jpg',
  '12th Fail': 'https://upload.wikimedia.org/wikipedia/en/f/f4/12th_Fail_poster.jpg',
  'Zindagi Na Milegi Dobara':
    'https://upload.wikimedia.org/wikipedia/en/1/17/Zindagi_Na_Milegi_Dobara.jpg',
  '3 Idiots': 'https://upload.wikimedia.org/wikipedia/en/d/df/3_idiots_poster.jpg',
  'Dune: Part Two': 'https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpg',
  Oppenheimer: 'https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg',
  'Top Gun: Maverick':
    'https://upload.wikimedia.org/wikipedia/en/1/13/Top_Gun_Maverick_Poster.jpg',
  'Interstellar: Beyond Time':
    'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg',
  'Cyber City 2099':
    'https://upload.wikimedia.org/wikipedia/en/0/0b/Blade_Runner_2049_poster.png',
  'The Last Symphony': 'https://upload.wikimedia.org/wikipedia/en/1/19/Whiplash_poster.jpg',
};

const WIKI_PAGES = {
  Shershaah: 'Shershaah',
  'Yeh Jawaani Hai Deewani': 'Yeh_Jawaani_Hai_Deewani',
  'Stree 2': 'Stree_2',
  Chhaava: 'Chhaava',
  Jawan: 'Jawan_(film)',
  Pathaan: 'Pathaan_(film)',
  '12th Fail': '12th_Fail',
  'Zindagi Na Milegi Dobara': 'Zindagi_Na_Milegi_Dobara',
  '3 Idiots': '3_Idiots',
  'Dune: Part Two': 'Dune:_Part_Two',
  Oppenheimer: 'Oppenheimer_(film)',
  'Top Gun: Maverick': 'Top_Gun:_Maverick',
  'Interstellar: Beyond Time': 'Interstellar_(film)',
  'Cyber City 2099': 'Blade_Runner_2049',
  'The Last Symphony': 'Whiplash_(2014_film)',
};

const normalizeTitle = (t) =>
  String(t || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');

const SEARCH_QUERIES = [
  { test: /^dhurandhar/, query: 'Dhurandhar Aditya Dhar Ranveer Singh film' },
  { test: /^ramayana/, query: 'Ramayana Part 1 Nitesh Tiwari film' },
  { test: /^king$/, query: 'King Shah Rukh Khan Siddharth Anand film' },
  { test: /^loveandwar$/, query: 'Love & War Sanjay Leela Bhansali film' },
  { test: /^border2$/, query: 'Border 2 Anurag Singh film' },
  { test: /^alpha$/, query: 'Alpha Shiv Rawail YRF Spy Universe film' },
  { test: /^toxic/, query: 'Toxic A Fairy Tale for Grown-Ups Yash film' },
  { test: /^avengers/, query: 'Avengers: Doomsday film' },
  {
    test: /spiderman/,
    query: 'Spider-Man: Brand New Day film',
    page: 'Spider-Man:_Brand_New_Day',
  },
  { test: /odyssey/, query: 'The Odyssey Christopher Nolan film' },
];

const findSearchEntry = (title) => {
  const key = normalizeTitle(title);
  return SEARCH_QUERIES.find((q) => q.test.test(key)) || null;
};

const fetchSummaryImage = async (page) => {
  const res = await axios.get(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(page)}`
  );
  return res.data?.thumbnail?.source || res.data?.originalimage?.source || null;
};

export const fetchPosterFromWikipedia = async (title) => {
  const entry = findSearchEntry(title);
  const page = WIKI_PAGES[title] || entry?.page;

  if (page) {
    try {
      const url = await fetchSummaryImage(page);
      if (url) return url;
    } catch {
      // Fallback to search query below
    }
  }

  try {
    const res = await axios.get('https://en.wikipedia.org/w/api.php', {
      params: {
        action: 'query',
        list: 'search',
        srsearch: entry ? entry.query : `${title} film`,
        srlimit: 5,
        format: 'json',
        origin: '*',
      },
    });
    const results = res.data?.query?.search || [];
    for (const result of results) {
      try {
        const url = await fetchSummaryImage(result.title.replace(/ /g, '_'));
        if (url) return url;
      } catch {
        // Try next result
      }
    }
  } catch {
    // Ignore network errors
  }
  return null;
};

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const wrapTitle = (title, maxLength = 14) => {
  const words = String(title || 'IMovies').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  words.forEach((word) => {
    if (current && `${current} ${word}`.length > maxLength) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  });
  if (current) lines.push(current);
  return lines.slice(0, 4);
};

const getMovieArtworkMeta = (movieOrTitle) => {
  const isObj = typeof movieOrTitle === 'object' && movieOrTitle !== null;
  const title = isObj ? movieOrTitle.title || 'Movie' : String(movieOrTitle || 'Movie');
  const genre = isObj ? String(movieOrTitle.genre || '') : '';
  const norm = normalizeTitle(title);
  const gLower = genre.toLowerCase();

  if (norm.includes('dhurandhar')) {
    return { c1: '#7f1d1d', c2: '#090d16', accent: '#f87171', badge: 'ESPIONAGE THRILLER' };
  }
  if (norm.includes('ramayana')) {
    return { c1: '#92400e', c2: '#1e1b4b', accent: '#fbbf24', badge: 'MYTHOLOGICAL EPIC' };
  }
  if (norm === 'king' || norm.includes('king')) {
    return { c1: '#831843', c2: '#090d16', accent: '#f472b6', badge: 'ACTION DRAMA' };
  }
  if (norm.includes('loveandwar')) {
    return { c1: '#9f1239', c2: '#172554', accent: '#fda4af', badge: 'ROMANTIC EPIC' };
  }
  if (norm.includes('border2')) {
    return { c1: '#14532d', c2: '#0f172a', accent: '#4ade80', badge: 'WAR ACTION' };
  }
  if (norm.includes('alpha')) {
    return { c1: '#312e81', c2: '#090d16', accent: '#818cf8', badge: 'SPY ACTION' };
  }
  if (norm.includes('toxic')) {
    return { c1: '#4c1d95', c2: '#090d16', accent: '#c084fc', badge: 'CRIME NOIR' };
  }
  if (norm.includes('avengers') || norm.includes('doomsday')) {
    return { c1: '#1e3a8a', c2: '#090d16', accent: '#60a5fa', badge: 'SUPERHERO EPIC' };
  }
  if (norm.includes('spiderman') || norm.includes('spider')) {
    return { c1: '#b91c1c', c2: '#1e1b4b', accent: '#fb7185', badge: 'WEB OF ACTION' };
  }
  if (norm.includes('odyssey')) {
    return { c1: '#78350f', c2: '#0f172a', accent: '#f59e0b', badge: 'ANCIENT ODYSSEY' };
  }

  if (gLower.includes('sci') || gLower.includes('space') || gLower.includes('cyber')) {
    return { c1: '#0f172a', c2: '#1d4ed8', accent: '#38bdf8', badge: 'SCI-FI CINEMA' };
  }
  if (gLower.includes('horror') || gLower.includes('thriller')) {
    return { c1: '#450a0a', c2: '#111827', accent: '#fb7185', badge: 'THRILLER' };
  }
  if (gLower.includes('romance') || gLower.includes('drama')) {
    return { c1: '#881337', c2: '#1e1b4b', accent: '#f9a8d4', badge: 'DRAMA' };
  }
  if (gLower.includes('comedy')) {
    return { c1: '#713f12', c2: '#1e293b', accent: '#fde047', badge: 'COMEDY' };
  }

  return {
    c1: '#be123c',
    c2: '#0d1526',
    accent: '#fda4af',
    badge: (genre.split(',')[0] || 'FEATURE FILM').trim().toUpperCase(),
  };
};

export const generatePoster = (movieOrTitle = 'Movie') => {
  const isObj = typeof movieOrTitle === 'object' && movieOrTitle !== null;
  const title = isObj ? movieOrTitle.title || 'IMovies' : String(movieOrTitle || 'IMovies');
  const meta = getMovieArtworkMeta(movieOrTitle);
  const lines = wrapTitle(title, 13);
  const startY = 210 - (lines.length - 1) * 18;

  const titleLines = lines
    .map(
      (line, idx) =>
        `<text x="150" y="${startY + idx * 36}" font-family="Arial, sans-serif" font-size="25" font-weight="800" fill="#ffffff" text-anchor="middle">${escapeXml(line)}</text>`
    )
    .join('');

  const filmHolesTop = [24, 68, 112, 156, 200, 244, 276]
    .map((x) => `<rect x="${x}" y="12" width="12" height="8" rx="2" fill="rgba(255,255,255,0.22)"/>`)
    .join('');

  const filmHolesBottom = [24, 68, 112, 156, 200, 244, 276]
    .map((x) => `<rect x="${x}" y="420" width="12" height="8" rx="2" fill="rgba(255,255,255,0.22)"/>`)
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="440" viewBox="0 0 300 440"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${meta.c1}"/><stop offset="100%" stop-color="${meta.c2}"/></linearGradient><radialGradient id="glow" cx="50%" cy="42%" r="55%"><stop offset="0%" stop-color="${meta.accent}" stop-opacity="0.28"/><stop offset="100%" stop-color="${meta.c2}" stop-opacity="0"/></radialGradient></defs><rect width="300" height="440" rx="14" fill="url(#bg)"/><rect width="300" height="440" rx="14" fill="url(#glow)"/><rect x="0" y="0" width="300" height="28" fill="rgba(0,0,0,0.35)"/>${filmHolesTop}<rect x="0" y="412" width="300" height="28" fill="rgba(0,0,0,0.35)"/>${filmHolesBottom}<rect x="16" y="40" width="268" height="360" rx="10" fill="none" stroke="${meta.accent}" stroke-opacity="0.35" stroke-width="1.5"/><circle cx="150" cy="92" r="24" fill="none" stroke="${meta.accent}" stroke-opacity="0.45" stroke-width="1.5"/><polygon points="145,82 145,102 162,92" fill="${meta.accent}" fill-opacity="0.85"/><text x="150" y="136" font-family="Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="${meta.accent}" text-anchor="middle">${escapeXml(meta.badge)}</text>${titleLines}<line x1="78" y1="${startY + lines.length * 36 + 8}" x2="222" y2="${startY + lines.length * 36 + 8}" stroke="${meta.accent}" stroke-width="2" stroke-opacity="0.7"/><text x="150" y="382" font-family="Arial, sans-serif" font-size="12" font-weight="700" letter-spacing="2.2" fill="#e2e8f0" text-anchor="middle">IMOVIES</text></svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const findMatchingThumbnail = (title) => {
  if (!title) return '';
  if (MOVIE_THUMBNAILS[title]) return MOVIE_THUMBNAILS[title];

  const targetNorm = normalizeTitle(title);
  for (const [key, url] of Object.entries(MOVIE_THUMBNAILS)) {
    if (normalizeTitle(key) === targetNorm) {
      return url;
    }
  }
  return '';
};

export const resolvePosterUrl = (movie, posters = {}) => {
  if (!movie) return generatePoster('IMovies');

  if (posters && typeof posters === 'object') {
    if (posters[movie.title]) return posters[movie.title];
    const targetNorm = normalizeTitle(movie.title);
    const matchedKey = Object.keys(posters).find(
      (k) => normalizeTitle(k) === targetNorm
    );
    if (matchedKey && posters[matchedKey]) return posters[matchedKey];
  }

  const directUrl =
    movie.posterUrl || movie.poster || movie.image || movie.thumbnail || '';
  if (typeof directUrl === 'string' && directUrl.trim()) {
    return directUrl.trim();
  }

  const presetThumb = findMatchingThumbnail(movie.title);
  if (presetThumb) return presetThumb;

  return generatePoster(movie);
};

export const matchesMovieCategory = (movie, category = 'All') => {
  if (!category || category === 'All') return true;
  const norm = normalizeTitle(movie?.title);
  const genreLower = String(movie?.genre || '').toLowerCase();

  if (category === 'Bollywood') {
    return genreLower.includes('bollywood') || BOLLYWOOD_TITLES.has(norm);
  }
  if (category === 'New Release') {
    return genreLower.includes('new release') || NEW_RELEASE_TITLES.has(norm);
  }
  if (category === 'Hollywood') {
    return (
      genreLower.includes('hollywood') ||
      (!genreLower.includes('bollywood') && !BOLLYWOOD_TITLES.has(norm))
    );
  }
  return true;
};

export const getSeatExtraCharge = (seatCode = '') => {
  const row = String(seatCode).slice(0, 1).toUpperCase();
  if (row === 'C' || row === 'D') return 50;
  if (row === 'E' || row === 'F') return 100;
  return 0;
};

export const getSeatTierLabel = (seatCode = '') => {
  const row = String(seatCode).slice(0, 1).toUpperCase();
  if (row === 'C' || row === 'D') return 'Gold (+₹50)';
  if (row === 'E' || row === 'F') return 'Platinum (+₹100)';
  return 'Silver (Base)';
};

export const sortSeats = (seatList = []) =>
  [...seatList].sort((a, b) => {
    const rowA = String(a).slice(0, 1);
    const rowB = String(b).slice(0, 1);
    if (rowA !== rowB) return rowA.localeCompare(rowB);
    return Number(a.slice(1)) - Number(b.slice(1));
  });