let isDragging = false;
let activeMatch = null;
let offset = {x: 0, y: 0};
let previousTime = null;
let rotationSpeed = 100; // rychlost rotacie v degrees per second
let rotationId; 
let isRotating = false;

function rotation(timestamp) {
    if (!previousTime) {
        previousTime = timestamp;
    }

    const timeBetweenFrames = (timestamp - previousTime) / 1000; // v sekundach
    const rotateBy = rotationSpeed * timeBetweenFrames; 

    const currentRot = Number(activeMatch.dataset.rot);
    const newRot = (currentRot + rotateBy) % 360;
    activeMatch.dataset.rot = newRot;

    activeMatch.setAttribute("transform", 
        `translate(${Number(activeMatch.dataset.x)}, ${Number(activeMatch.dataset.y)}) 
        rotate(${-newRot})`);
    previousTime = timestamp;
    rotationId = requestAnimationFrame(rotation);
}

function startRotation() {
    if (isRotating) {
        return;
    }

    isRotating = true;
    previousTime = null;
    rotationId = requestAnimationFrame(rotation);
}

function stopRotation() {
    isRotating = false;
    cancelAnimationFrame(rotationId);
}

function snapToAngle(match) {
    const currentRot = Number(match.dataset.rot) % 360;

    const quadrant = Math.floor(currentRot / 90);
    const baseAngle = quadrant * 90;
    const moduloRot = currentRot % 90;
    
    let offset = 0;
    
    if (moduloRot <= 15) offset = 0;
    else if (moduloRot <= 37.5) offset = 30;
    else if (moduloRot <= 52.5) offset = 45;
    else if (moduloRot <= 75) offset = 60;
    else offset = 90;
    
    let updatedRot = (baseAngle + offset) % 360;

    match.setAttribute("transform", 
        `translate(${Number(match.dataset.x)}, ${Number(match.dataset.y)}) 
        rotate(${-updatedRot})`);
    match.dataset.rot = updatedRot;
}

function rotationEnd() {
    stopRotation();
    snapToAngle(activeMatch);
    if (disableDragDrop) return;

    if (checkCurrentConfiguration(
        getCurrentCoordinates(matchsticks), currentPuzzle.solutions, 10)) {

        statusMessage.textContent = "Správne riešenie!";
        disableDragDrop = true;
        hintClicked = false;
        if (recording) {
            stopRecording();
        }
    }
}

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
        statusMessage.textContent = "Správne riešenie!";
        hintClicked = false;
        disableDragDrop = true;
        hintClicked = false;
        if (recording) {
            stopRecording();
        }
    }
});

rotate_btn.addEventListener("pointerdown", () => {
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

   startRotation();
});

rotate_btn.addEventListener("pointerup", () => {
    rotationEnd();
});

rotate_btn.addEventListener("pointercancel", () => {
    rotationEnd();
});

rotate_btn.addEventListener("pointerleave", () => {
    rotationEnd();
});
