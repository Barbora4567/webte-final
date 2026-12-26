const STORAGE_KEY = "zapalky_played_puzzles";

function loadPlayed() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function savePlayed(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function markPuzzlePlayed(category, puzzleId) {
  const played = loadPlayed();
  if (!played[category]) {
    played[category] = [];
  }
  if (!played[category].includes(puzzleId)) {
    played[category].push(puzzleId);
    savePlayed(played);
  }
}

function getNextPuzzle(category, allPuzzles, currentPuzzleId = null) {
  const categoryPuzzles = allPuzzles.filter((p) => p.category === category);
  if (categoryPuzzles.length === 0) return null;

  const played = loadPlayed();
  const playedIds = played[category] || [];

  // Only unsolved puzzles
  let available = categoryPuzzles.filter((p) => !playedIds.includes(p.id));

  // If all puzzles in this category are solved, reset and start over
  if (available.length === 0) {
    played[category] = [];
    savePlayed(played);
    available = categoryPuzzles;
  }

  // Avoid repeating the exact same puzzle twice in a row (when another option exists)
  if (available.length > 1 && currentPuzzleId) {
    available = available.filter((p) => p.id !== currentPuzzleId);
  }

  const randomIndex = Math.floor(Math.random() * available.length);
  return available[randomIndex];
}


function getCategoryProgress(category, allPuzzles) {
  const categoryPuzzles = allPuzzles.filter((p) => p.category === category);
  const played = loadPlayed();
  const playedIds = played[category] || [];
  const validPlayedCount = playedIds.filter((id) =>
    categoryPuzzles.some((p) => p.id === id)
  ).length;

  return {
    played: validPlayedCount,
    total: categoryPuzzles.length
  };
}
