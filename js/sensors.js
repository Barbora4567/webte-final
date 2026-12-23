function initSensors({ onShowSolution, onResetPuzzle }) {
  let lastTiltTrigger = 0;
  let shakeCount = 0;
  let lastShakeTime = 0;

  function handleOrientation(event) {
    const gamma = event.gamma; // tilting left/right (-90 to 90)
    if (gamma === null) return;

    //debuggin line:
    //document.getElementById("status-message").textContent = "gamma: " + Math.round(gamma);

    const now = Date.now();
    // tilting left (< -35 deg),  (cooldown 2s)
    if (gamma < -35 && now - lastTiltTrigger > 2000) {
      lastTiltTrigger = now;
      if (typeof onShowSolution === "function") {
        onShowSolution();
      }
    }
  }

  function handleMotion(event) {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;

    const totalAccel = Math.sqrt(
      (acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2
    );

    // stronger shake?
    if (totalAccel > 14) {
      const now = Date.now();
      if (now - lastShakeTime > 250 && now - lastShakeTime < 1200) {
        shakeCount += 1;
      } else if (now - lastShakeTime >= 1200) {
        shakeCount = 1;
      }
      lastShakeTime = now;

      if (shakeCount >= 2) {
        shakeCount = 0;
        if (typeof onResetPuzzle === "function") {
          onResetPuzzle();
        }
      }
    }
  }

  async function requestPermissions() {
    if (
      typeof DeviceMotionEvent !== "undefined" &&
      typeof DeviceMotionEvent.requestPermission === "function"
    ) {
      const res = await DeviceMotionEvent.requestPermission();
      if (res !== "granted") return false;
    }
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission === "function"
    ) {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res !== "granted") return false;
    }

    window.addEventListener("deviceorientation", handleOrientation);
    window.addEventListener("devicemotion", handleMotion);
    return true;
  }

  return { requestPermissions };
}

document.addEventListener("DOMContentLoaded", () => {
  const statusEl = document.getElementById("status-message");

  const sensors = initSensors({
    onShowSolution: () => {
      document.getElementById("btn-solution")?.click();
    },
    onResetPuzzle: () => {
      document.getElementById("btn-reset")?.click();
    }
  });

  const enableBtn = document.getElementById("btn-enable-sensors");
  if (enableBtn) {
    enableBtn.addEventListener("click", async () => {
      const granted = await sensors.requestPermissions();
      if (statusEl) {
        statusEl.textContent = granted
          ? "Senzory sú aktívne (náklon doľava = riešenie, 2× zatrasenie = reset)."
          : "Povolenie pre senzory bolo zamietnuté.";
      }
    });
  }
});

