let isDragging = false;
let activeMatch = null;
let offset = {x: 0, y: 0};

function getSVGCoordinates(event) {
    const point = svg.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    return point.matrixTransform(svg.getScreenCTM().inverse());
}

svg.addEventListener("pointerdown", (event) => {
    const target = event.target.closest("g");
    
    if (!target) {
        activeMatch = null;
        return;
    }
    else if (disableDragDrop) {
        statusMessage.textContent = "Pri zobrazení riešenia je pohyb zápaliek vypnutý!";
        hintClicked = false;
        return;
    }
    
    activeMatch = target;

    if (activeMatch.classList.contains("resetting")) {
        activeMatch.classList.remove("resetting");
    }
    
    isDragging = true;

    // zobraz aktualne vybranu zapalku on-top
    svg.appendChild(activeMatch);

    document.body.classList.add("dragging");

    const cursor = getSVGCoordinates(event);

    const current_x = Number(activeMatch.dataset.x);
    const current_y = Number(activeMatch.dataset.y);

    offset.x = cursor.x - current_x;
    offset.y = cursor.y - current_y;
});

svg.addEventListener("pointermove", (event) => {
    if (!isDragging) {
        return;
    }

    const cursor = getSVGCoordinates(event);

    const nextX = cursor.x - offset.x;
    const nextY = cursor.y - offset.y;

    activeMatch.dataset.x = nextX;
    activeMatch.dataset.y = nextY;
    activeMatch.setAttribute("transform",
         `translate(${nextX}, ${nextY}) rotate(${-activeMatch.dataset.rot})`);
});

svg.addEventListener("pointerup", () => {
    if (!isDragging) {
        return;
    }

    isDragging = false;
    document.body.classList.remove("dragging");

    if (checkCurrentConfiguration(
        getCurrentCoordinates(matchsticks), currentPuzzle.solutions, 10
    )) {
        hintClicked = false;
        disableDragDrop = true;
        markPuzzlePlayed(selectedCategory, currentPuzzle.id);
        const progress = getCategoryProgress(selectedCategory, allPuzzles);
        puzzleCategoryProgress.textContent = `${progress.played} / ${progress.total}`;
        if (recording) {
            stopRecording();
            statusMessage.textContent = "Správne riešenie! Nahrávanie ukončené.";
        }
        else {
            statusMessage.textContent = "Správne riešenie!";
        }
    }
});

rotate_btn.addEventListener("click", () => {
    if (!activeMatch) {
        statusMessage.textContent = "Nie je vybraná žiadna zápalka!";
        hintClicked = false;
        return;
    }
    if (activeMatch.classList.contains("resetting")) {
        activeMatch.classList.remove("resetting");
    }

    if (disableDragDrop) {
        disableDragDrop = true;
        statusMessage.textContent = "Pri zobrazení riešenia je pohyb zápaliek vypnutý!";
        return;
    }

    activeMatch.dataset.rot = Number(activeMatch.dataset.rot) + 45;
    activeMatch.setAttribute("transform", 
        `translate(${Number(activeMatch.dataset.x)}, ${Number(activeMatch.dataset.y)}) 
        rotate(${Number(-activeMatch.dataset.rot)})`);

    if (checkCurrentConfiguration(
        getCurrentCoordinates(matchsticks), currentPuzzle.solutions, 10
    )) {
        hintClicked = false;
        disableDragDrop = true;
        markPuzzlePlayed(selectedCategory, currentPuzzle.id);
        const progress = getCategoryProgress(selectedCategory, allPuzzles);
        puzzleCategoryProgress.textContent = `${progress.played} / ${progress.total}`;
        if (recording) {
            //stopRecording();
            statusMessage.textContent = "Správne riešenie! Nahrávanie ukončené.";

            // Fix aby sa vykreslila aj posledna rotacia pred ukoncenim videa
            setTimeout(() => {
                stopRecording();
            }, 300);
        }
        else {
            statusMessage.textContent = "Správne riešenie!";
        }
    }
});
