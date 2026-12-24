(() => {
  "use strict";
  const stage = document.querySelector("#tree-stage");
  const gift = document.querySelector("#gift");
  const canvas = document.querySelector("#tree-image");
  const ctx = canvas.getContext("2d", {alpha:false});
  const guide = document.querySelector("#gift-guide");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sheets = new Array(31);
  let nextSheet = 0, loading = 0;
  // Load sprite sheets in the background, with a limited number of requests.
  function loadMore() {
    while (loading < 4 && nextSheet < sheets.length) {
      const i = nextSheet++;
      const image = new Image();
      loading++;
      image.onload = () => { sheets[i] = image; loading--; loadMore(); };
      image.onerror = () => { loading--; loadMore(); };
      image.src = "tree-sheets/" + String(i).padStart(2, "0") + ".webp";
    }
  }
  loadMore();
  const arrowFrames = [
    ["   .#.   ","   :%:   ","   :#:   ","...###..."," :#%@%#: ","  :#%#:  ","   :#:   ","    .    "].join("\n"),
    ["   :*:   ","   :#:   ","   :%:   ",":::%%%:::"," .#%#%#. ","  :%%%:  ","   :%:   ","    :    "].join("\n"),
    ["   .%.   ","   :%:   ","   :#:   ","...###..."," :#%@%#: ","  :#%#:  ","   :#:   ","    .    "].join("\n")
  ];
  let arrowFrame = -1;
  let opening = false;
  let frame = -1, previous, accumulator = 0;
  const frameTime = 1000 / 24;
  function draw(i) {
    const sheet = sheets[Math.floor(i / 8)];
    if (!sheet) return false;
    const cell = i % 8;
    ctx.drawImage(sheet, (cell % 4) * 600, Math.floor(cell / 4) * 900,
      600, 900, 0, 0, 600, 900);
    const p = TREE_POSITIONS[i];
    gift.hidden = guide.hidden = !p.visible;
    gift.style.left = p.x + "%";
    gift.style.top = p.y + "%";
    guide.style.left = p.x + "%";
    guide.style.top = (p.y - 3.4) + "%";
    const a = Math.floor(i / 4) % arrowFrames.length;
    if (a !== arrowFrame) { guide.textContent = arrowFrames[a]; arrowFrame = a; }
    frame = i;
    return true;
  }
  function tick(now) {
    if (stage.hidden || opening) return;
    if (previous === undefined) previous = now;
    const delta = Math.min(now - previous, 100);
    previous = now;
    if (reduced.matches) {
      if (frame !== 56) draw(56);
    } else if (frame < 0) {
      draw(0);
    } else {
      accumulator = Math.min(accumulator + delta, frameTime * 3);
      while (accumulator >= frameTime) {
        const next = frame === 247 ? 56 : frame + 1;
        if (!draw(next)) { accumulator = frameTime; break; }
        accumulator -= frameTime;
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  gift.addEventListener("click", () => {
    if (opening) return;
    opening = true;
    const rect = gift.getBoundingClientRect();
    guide.hidden = gift.hidden = true;
    window.playGiftOpening({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      width: rect.width,
      height: rect.height
    }, () => {
      stage.hidden = true;
      document.querySelector("#frame").hidden = false;
      document.querySelector("#art").focus({preventScroll:true});
    });
  });
})();


