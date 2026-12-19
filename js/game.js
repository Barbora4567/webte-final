const svg_namespace = "http://www.w3.org/2000/svg";
const board = document.getElementById("game-board");

// vlozenie svg do game-board TODO: musim este doriesit responzivitu 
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

    return match;
}

// quizArray parameter ma predpokladanu formu [[x,y,rot], ...]
function renderQuiz(quizArray) {
    for (const point of quizArray) {
        const match = createAndDrawMatch(point[0], point[1], point[2]);
        svg.append(match);
    }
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

        console.log(match);

        match.classList.add("resetting");

        // Force the browser to apply the current styles
        match.getBoundingClientRect();

        match.setAttribute("transform", `translate(${x}, ${y}) rotate(${-rot})`);

        match.addEventListener("transitionend", () => {
            match.classList.remove("resetting");
        }, { once: true });
    }
}

document.getElementById("btn-reset").addEventListener("click", () => {
    resetQuiz();
});

// test
renderQuiz([[100, 50, 45], [160, 30, 0]]); 
