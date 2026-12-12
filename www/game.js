(() => {
  "use strict";

  function initGame() {
    const byId = (id) => document.getElementById(id);
    const playBtn = byId("playBtn");
    const home = byId("home");
    const game = byId("game");
    const canvas = byId("gameCanvas");
    const result = byId("result");

    if (!playBtn || !home || !game || !canvas) {
      console.error("Rhythm Dream: required HTML element is missing.");
      return;
    }

    const ctx = canvas.getContext("2d");
    let notes = [];
    let score = 0;
    let combo = 0;
    let hits = 0;
    let misses = 0;
    let startTime = 0;
    let running = false;
    let frame = 0;
    let audioContext = null;

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function updateHud() {
      byId("score").textContent = String(score).padStart(6, "0");
      byId("combo").textContent = String(combo);
      const total = hits + misses;
      byId("accuracy").textContent =
        (total ? (hits / total) * 100 : 100).toFixed(1) + "%";
    }

    function makeChart() {
      notes = [];
      for (let beat = 2; beat < 43; beat++) {
        if (beat % 4 === 0 || Math.random() > 0.28) {
          notes.push({
            lane: Math.floor(Math.random() * 5),
            time: beat * 560,
            done: false
          });
        }
      }
    }

    function playTone(frequency) {
      try {
        if (!audioContext) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          audioContext = new AudioCtx();
        }
        if (audioContext.state === "suspended") audioContext.resume();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.06, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.11);
      } catch (error) {
        console.warn("Audio unavailable:", error);
      }
    }

    function startGame() {
      cancelAnimationFrame(frame);
      score = 0;
      combo = 0;
      hits = 0;
      misses = 0;
      makeChart();
      resizeCanvas();
      updateHud();
      if (result) result.classList.add("hidden");
      home.classList.add("hidden");
      game.classList.remove("hidden");
      byId("judgement").textContent = "GO!";
      startTime = performance.now();
      running = true;
      drawFrame();
    }

    function finishGame() {
      running = false;
      byId("finalScore").textContent = String(score).padStart(6, "0");
      const total = hits + misses;
      const accuracy = total ? ((hits / total) * 100).toFixed(1) : "100.0";
      byId("finalStats").textContent =
        hits + " hits • " + misses + " misses • " + accuracy + "% accuracy";
      result.classList.remove("hidden");
    }

    function drawFrame() {
      if (!running) return;
      const elapsed = performance.now() - startTime;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const laneWidth = width / 5;
      const hitLine = height * 0.82;

      ctx.clearRect(0, 0, width, height);
      for (let lane = 0; lane < 5; lane++) {
        ctx.fillStyle = lane % 2 ? "rgba(255,255,255,.035)" : "rgba(190,120,255,.07)";
        ctx.fillRect(lane * laneWidth, 0, laneWidth, height);
        ctx.strokeStyle = "rgba(255,255,255,.18)";
        ctx.strokeRect(lane * laneWidth, 0, laneWidth, height);
        ctx.fillStyle = "rgba(255,135,205,.28)";
        ctx.fillRect(lane * laneWidth + 2, hitLine - 3, laneWidth - 4, 6);
      }

      notes.forEach((note) => {
        if (note.done) return;
        const y = hitLine - ((note.time - elapsed) / 1700) * (hitLine + 30);
        if (elapsed > note.time + 190) {
          note.done = true;
          misses++;
          combo = 0;
          byId("judgement").textContent = "MISS";
          updateHud();
          return;
        }
        if (y > -25 && y < height + 20) {
          const x = note.lane * laneWidth + laneWidth * 0.13;
          ctx.fillStyle = "#ff94d2";
          ctx.shadowColor = "#ff75c9";
          ctx.shadowBlur = 14;
          ctx.beginPath();
          if (typeof ctx.roundRect === "function") {
            ctx.roundRect(x, y - 12, laneWidth * 0.74, 24, 8);
          } else {
            ctx.rect(x, y - 12, laneWidth * 0.74, 24);
          }
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      if (elapsed >= 24000) {
        finishGame();
        return;
      }
      frame = requestAnimationFrame(drawFrame);
    }

    function hitLane(lane) {
      if (!running) return;
      const elapsed = performance.now() - startTime;
      let target = null;
      let nearest = Infinity;
      notes.forEach((note) => {
        if (note.done || note.lane !== lane) return;
        const distance = Math.abs(note.time - elapsed);
        if (distance < nearest) {
          nearest = distance;
          target = note;
        }
      });

      if (target && nearest <= 190) {
        target.done = true;
        hits++;
        combo++;
        if (nearest <= 75) {
          score += 1000;
          byId("judgement").textContent = "PERFECT";
          playTone(880);
        } else {
          score += 650;
          byId("judgement").textContent = "GREAT";
          playTone(660);
        }
      } else {
        combo = 0;
        byId("judgement").textContent = "MISS";
        playTone(220);
      }
      updateHud();
    }

    function laneAt(clientX) {
      const rect = canvas.getBoundingClientRect();
      return Math.max(0, Math.min(4, Math.floor((clientX - rect.left) / (rect.width / 5))));
    }

    playBtn.addEventListener("click", function (event) {
      event.preventDefault();
      startGame();
    });

    canvas.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      hitLane(laneAt(event.clientX));
    });

    window.addEventListener("keydown", function (event) {
      const lane = ["a", "s", "d", "f", "g"].indexOf(event.key.toLowerCase());
      if (lane !== -1) hitLane(lane);
    });

    byId("exitBtn").addEventListener("click", function () {
      running = false;
      cancelAnimationFrame(frame);
      game.classList.add("hidden");
      home.classList.remove("hidden");
    });
    byId("againBtn").addEventListener("click", startGame);
    byId("homeBtn").addEventListener("click", function () {
      byId("exitBtn").click();
    });
    window.addEventListener("resize", resizeCanvas);
    console.log("JKT48 Rhythm Dream game.js loaded successfully.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGame, { once: true });
  } else {
    initGame();
  }
})();
