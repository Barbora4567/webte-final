//function names:

// js/storage.js (Osoba B) exportuje:
export function getNextPuzzle(category, allPuzzles) { /* vráti náhodnú neohranú úlohu */ }
export function markPuzzlePlayed(category, puzzleId) { /* uloží do localStorage */ }
export function getCategoryProgress(category, allPuzzles) { /* vráti { played: 2, total: 5 } */ }

// js/sensors.js (Osoba B) exportuje:
export function initSensors({ onShowSolution, onResetPuzzle }) {
  // náklon doľava -> zavolá onShowSolution()
  // 2x zatrasenie -> zavolá onResetPuzzle()
}