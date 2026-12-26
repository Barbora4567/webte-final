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

  // Only unsolved puzzles in their original order
  let available = categoryPuzzles.filter((p) => !playedIds.includes(p.id));

  // If every puzzle in this category is solved, reset and start over
  if (available.length === 0) {
    played[category] = [];
    savePlayed(played);
    available = categoryPuzzles;
  }

  // If there's no current puzzle (e.g. first load or switching categories), return the first unsolved one
  if (!currentPuzzleId) {
    return available[0];
  }

  // Find the current puzzle in the unsolved list and move to the next one (wrapping around)
  const currentIndex = available.findIndex((p) => p.id === currentPuzzleId);
  if (currentIndex === -1) {
    return available[0];
  }

  const nextIndex = (currentIndex + 1) % available.length;
  return available[nextIndex];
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
