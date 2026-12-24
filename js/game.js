const svg_namespace = "http://www.w3.org/2000/svg";
const board = document.getElementById("game-board");
const matchsticks = []; // sluzi na uchovanie povodneho poradia
const statusMessage = document.getElementById("status-message");
const puzzleTitle = document.getElementById("puzzle-title");
const puzzleDescription = document.getElementById("puzzle-description");
const puzzleCategoryProgress = document.getElementById("progress-text");
const categorySelect = document.getElementById("category-select");
const buttonNext = document.getElementById("btn-next");

let currentPuzzle = null;
let hintClicked = false;
let allPuzzles;
let selectedCategory = "numeric";
let disableDragDrop = false;
let showingSolution = false; // kontroluje, ci je aktualne ukazane riesenie
let animationInProgress = false; //Kontroluje priebeh animacie showSolution

// counter kolkokrat pouzivatel klikol na "Zobrazit riesenie" aby sa dalo prepinat
// medzi viacerymi moznymi rieseniami
let solutionIndex = 0; 

// vlozenie svg do game-board
const svg = document.createElementNS(svg_namespace, "svg");
svg.setAttribute("viewBox", "0 0 800 350");
svg.setAttribute("id", "svg");
board.append(svg);

/* 
Button na otacanie zapalky.
*/
const rotate_btn = document.createElement("button");
rotate_btn.id = "rotate-button";
rotate_btn.textContent = "Otoč zápalku";
board.append(rotate_btn);

const length = 60;
const thickness = 6;
const headRx = 8;
const headRy = 5;

// Funkcia vytvory a nakresli novu zapalku so stredom v bode (x,y) a rotaciou rot
function createAndDrawMatch(x, y, rot) {
    const match = document.createElementNS(svg_namespace, "g");

    // Invisible larger touch target (26px tall instead of 6px)
    //for easier manipulation on mobile
    const hitbox = document.createElementNS(svg_namespace, "rect");
    hitbox.setAttribute("x", `${-length / 2 - 8}`);
    hitbox.setAttribute("y", "-13");
    hitbox.setAttribute("width", `${length + 20}`);
    hitbox.setAttribute("height", "30");
    hitbox.setAttribute("fill", "transparent");
    
    const shaft = document.createElementNS(svg_namespace, "rect");
    shaft.setAttribute("x", `${-length/2}`);
    shaft.setAttribute("y", `${-thickness/2}`);
    shaft.setAttribute("width", `${length}`);
    shaft.setAttribute("height", `${thickness}`);
    shaft.setAttribute("rx", "1");
    shaft.setAttribute("fill", "#D2A679");

    const head = document.createElementNS(svg_namespace, "ellipse");
    head.setAttribute("cx", `${length/2}`);
    head.setAttribute("cy", "0");
    head.setAttribute("rx", `${headRx}`);
    head.setAttribute("ry", `${headRy}`);
    head.setAttribute("fill", "crimson");

    match.append(shaft, head);
    match.setAttribute("class", "matchstick");
    match.setAttribute("data-x", `${x}`);
    match.setAttribute("data-y", `${y}`);
    match.setAttribute("data-rot", `${rot}`);
    match.setAttribute("data-startingx", `${x}`);
    match.setAttribute("data-startingy", `${y}`);
    match.setAttribute("data-startingrot", `${rot}`);
    // -rot pre rotaciu v protismere rucickovych hodiniek
    match.setAttribute("transform", `translate(${x}, ${y}) rotate(${-rot})`);

    matchsticks.push(match);
    return match;
}

async function loadPuzzlesJson() {
    const response = await fetch("data/puzzles.json");
    const puzzles = await response.json();
    return puzzles;
}

// puzzleArray parameter ma predpokladanu formu [[x,y,rot], ...]
function renderQuiz(puzzleArray) {
    svg.replaceChildren();
    matchsticks.length = 0;
    for (const point of puzzleArray) {
        const match = createAndDrawMatch(point[0], point[1], point[2]);
        svg.append(match);
    }
}

function moveMatchAnimated(match, x, y, rot) {
    match.classList.add("resetting");

    // Force the browser to apply the current styles
    match.getBoundingClientRect();

    match.setAttribute("transform", `translate(${x}, ${y}) rotate(${-rot})`);
}

function resetQuiz() {
    const matchsticks = document.querySelectorAll("g");
    for (const match of matchsticks) {
        const x = match.dataset.startingx;
        const y = match.dataset.startingy;
        const rot = match.dataset.startingrot;

        match.dataset.x = x;
        match.dataset.y = y;
        match.dataset.rot = rot;

        moveMatchAnimated(match, x, y, rot);
    }
}

function showSolution(currentPuzzle, solutionsIndex) {
    for (let ii = 0; ii < matchsticks.length; ii++) {
        const destX = currentPuzzle.solutions[solutionsIndex][ii][0];
        const destY = currentPuzzle.solutions[solutionsIndex][ii][1];
        const destRot = currentPuzzle.solutions[solutionsIndex][ii][2];

        matchsticks[ii].dataset.x = destX;
        matchsticks[ii].dataset.y = destY;
        matchsticks[ii].dataset.rot = destRot;

        moveMatchAnimated(matchsticks[ii], destX, destY, destRot);
    }
    animationInProgress = false;
}

function puzzleTitleDescription(currentPuzzle) {
    if (currentPuzzle) {
        puzzleTitle.textContent = currentPuzzle.title;
        puzzleDescription.textContent = currentPuzzle.description;
    }
    else {
        puzzleTitle.textContent = "Nie je vybraný hlavolam!";
        puzzleDescription.textContent = "Vyberte si prosím hlavolam.";
    }
}

function isWithinStartingRadius(radius) {
    for (const match of document.querySelectorAll("g")) {
        if (!(Math.hypot(match.dataset.x - match.dataset.startingx, 
            match.dataset.y - match.dataset.startingy) <= radius)) {
            return false;
        }
    }
    return true;
}

async function initialize() {
    allPuzzles = (await loadPuzzlesJson()).puzzles;
    buttonNext.click();
}

document.getElementById("btn-reset").addEventListener("click", () => {
    if (!currentPuzzle) {
        statusMessage.textContent = "Aktuálne nie je vybraný žiadny hlavolam.";
        return;
    }
    
    if (animationInProgress) {
        statusMessage.textContent = "Kompletizuje sa animácia riešenia. \
            Pred obnovením úlohy počkajte na jej dokončenie.";
        return;
    }

    statusMessage.textContent = "";

    resetQuiz();

    //solutionIndex = 0;
    hintClicked = false;
    disableDragDrop = false;
    showingSolution = false;
});

buttonNext.addEventListener("click", async () => {
    if (animationInProgress) {
        statusMessage.textContent = "Kompletizuje sa animácia riešenia. \
            Pred načítaním ďalšej úlohy počkajte na jej dokončenie.";
        return;
    }

    statusMessage.textContent = "";

    const puzzle = getNextPuzzle(selectedCategory, allPuzzles);
    
    renderQuiz(puzzle.initialMatches);
    currentPuzzle = puzzle;
    puzzleTitleDescription(currentPuzzle);

    markPuzzlePlayed(selectedCategory, currentPuzzle.id);
    const progress = getCategoryProgress(selectedCategory, allPuzzles);
    puzzleCategoryProgress.textContent = `${progress.played} / ${progress.total}`;
    solutionIndex = 0;
    hintClicked = false;
    disableDragDrop = false;
    showingSolution = false;
    if (recording) {
        stopRecording();
    }
});

document.getElementById("btn-solution").addEventListener("click", () => {
    if (!currentPuzzle) {
        statusMessage.textContent = "Aktuálne nie je vybraný žiadny hlavolam.";
        return;
    }

    let numSolutions = currentPuzzle.solutions.length;
    solutionIndex %= numSolutions;

    const indexCopy = solutionIndex;
    animationInProgress = true;

    if (!isWithinStartingRadius(5)) {
        resetQuiz();
        setTimeout(function(){
            showSolution(currentPuzzle, indexCopy);
        }, 1000); 
    }
    else {
        showSolution(currentPuzzle, indexCopy);
    }

    if (numSolutions > 1) {
        statusMessage.textContent = 
            `Riešenie ${solutionIndex + 1}/${numSolutions}.
            Klikni znovu pre zobrazenie ďalšieho riešenia.`
    }
    else {
        statusMessage.textContent = `Riešenie ${solutionIndex + 1}/${numSolutions}`;
    }
    
    //showSolution(currentPuzzle, solutionIndex);
    disableDragDrop = true;
    showingSolution = true;
    solutionIndex += 1;
});

document.getElementById("btn-hint").addEventListener("click", () => {
    if (!currentPuzzle) {
        statusMessage.textContent = "Aktuálne nie je vybraný žiadny hlavolam.";
        return;
    }
    else if (hintClicked) {
        statusMessage.textContent = "";
        hintClicked = false;
    }
    else {
    statusMessage.textContent = currentPuzzle.hint;
    hintClicked = true;
    }
});

categorySelect.addEventListener("change", (event) => {
    selectedCategory = event.target.value;
    buttonNext.click();
});

initialize();

// helper function, ktora vrati pole formatu [[x,y,rot]] z pola zapaliek ako objektov
function getCurrentCoordinates(matches) {
    const retVal = [];
    let helper = [];

    for (const match of matches) {
        helper = [match.dataset.x, match.dataset.y, match.dataset.rot];
        retVal.push(helper);
    }

    return retVal;
}

function normalizePuzzleSolution(solution) {
    const minX = Math.min(...solution.map((a) => a[0]));
    const minY = Math.min(...solution.map((a) => a[1]));

    const normalized = solution.map(([x, y, rot]) => [x - minX, y - minY, rot]);
    return normalized;
}

function isAngleWithinTolerance(rotCurrent, rotSolution, tolerance) {
    if (Math.abs((rotCurrent - rotSolution) % 180) <= tolerance) {
        return true;
    }
    return false;
}

function checkCurrentConfiguration(current, solutions, radius=10) {
    const normalizedCurrent = normalizePuzzleSolution(current);

    for (const solution of solutions) {
        const normalizedSolution = normalizePuzzleSolution(solution);
        let allIndicesFound = true;

        for (const point of normalizedCurrent) {
            const index = normalizedSolution.findIndex((solutionPoint) => 
                Math.hypot(point[0] - solutionPoint[0], point[1] - solutionPoint[1])
                <= radius && isAngleWithinTolerance(point[2], solutionPoint[2], 30)
                
            );

            if (index === -1) {
                allIndicesFound = false;
            }

            normalizedSolution.splice(index, 1);
        }
        if (allIndicesFound) {
            return true;
        }
    }
    return false;
}
