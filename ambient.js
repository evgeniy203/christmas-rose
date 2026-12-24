(() => {
  "use strict";
  const audio = new Audio("ambient.mp3");
  audio.loop = true;
  audio.volume = 0.035;
  const toggle = document.createElement("button");
  toggle.id = "ambient-toggle";
  toggle.type = "button";
  document.body.appendChild(toggle);
  let manuallyPaused = false;
  function update() {
    const playing = !audio.paused;
    toggle.textContent = playing ? "♪" : "♪ ×";
    toggle.setAttribute("aria-label", playing ? "Выключить музыку" : "Включить музыку");
    toggle.setAttribute("aria-pressed", String(playing));
  }
  function stopListening() {
    document.removeEventListener("click", onGesture, true);
    document.removeEventListener("keydown", onGesture, true);
  }
  function play() {
    if (manuallyPaused) return;
    audio.play().then(() => {
      update();
      stopListening();
    }).catch(() => {
      // Autoplay may be blocked until the visitor interacts with the page.
    });
  }
  function onGesture(event) {
    if (event.target === toggle || toggle.contains(event.target)) return;
    play();
  }
  audio.addEventListener("playing", update);
  audio.addEventListener("pause", update);
  audio.addEventListener("error", () => {
    toggle.hidden = true;
    stopListening();
  });
  toggle.addEventListener("click", () => {
    stopListening();
    if (audio.paused) {
      manuallyPaused = false;
      play();
    } else {
      manuallyPaused = true;
      audio.pause();
      update();
    }
  });
  update();
  document.addEventListener("click", onGesture, true);
  document.addEventListener("keydown", onGesture, true);
  play();
})();
