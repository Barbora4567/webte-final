const recordBtn = document.getElementById("btn-record");
let recording = false;

// vytvorenie skryteho canvas aby sa dalo vyuzit canvas.captureStream 
const recordingCanvas = document.createElement('canvas');
const ctx = recordingCanvas.getContext('2d');

const svgViewBox = svg.viewBox.baseVal;
recordingCanvas.width = svgViewBox.width;
recordingCanvas.height = svgViewBox.height;

let recorder = null;
let animationId = null;

function drawRecordingFrame() {
    ctx.resetTransform();

    ctx.fillStyle = "#2b2d42";
    ctx.fillRect(0, 0, recordingCanvas.width, recordingCanvas.height);

    const inverse = svg.getScreenCTM().inverse();

    for (const match of svg.querySelectorAll("g")) {
        const matrix = inverse.multiply(match.getScreenCTM());

        ctx.save();
        ctx.transform(
            matrix.a, matrix.b,
            matrix.c, matrix.d,
            matrix.e, matrix.f
        );

        // vykreslenie palicky zapalky
        ctx.fillStyle = "#D2A679";
        ctx.beginPath();
        ctx.roundRect(-30, -3, 60, 6, 1);
        ctx.fill();

        // vykreslenie hlavicky zapalky
        ctx.fillStyle = "crimson";
        ctx.beginPath();
        ctx.ellipse(30, 0, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

function recordFrame() {
        drawRecordingFrame();
        animationId = requestAnimationFrame(recordFrame);
    }

function startRecording() {
    if (recorder !== null) return;

    const chunks = [];
    const stream = recordingCanvas.captureStream(30);

    recorder = new MediaRecorder(stream);

    recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            chunks.push(event.data);
        }
    };

    recorder.onstop = () => {
        const type = recorder.mimeType;
        const blob = new Blob(chunks, { type });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;

        const extension = type.includes("mp4") ? "mp4" : "webm";
        link.download = `solution.${extension}`;

        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        stream.getTracks().forEach(track => track.stop());
        recorder = null;
    };

    recorder.start();
    recordFrame();

    recording = true;
}

function stopRecording() {
    if (recorder?.state === "recording") {
        cancelAnimationFrame(animationId);
        recorder.stop();
        recording = false;
    }
}

recordBtn.addEventListener("click", () => {
    if (recording) {
        statusMessage.textContent = "Nahrávanie ukončené!";
        hintClicked = false;
        stopRecording();
    }
    else {
        startRecording();
        statusMessage.textContent = "Nahrávanie spustené! Pre ukončenie klikni\
            znovu na tlačidlo, vyrieš hlavolam alebo prejdi na ďalší hlavolam.";
        hintClicked = false;
    }
});
