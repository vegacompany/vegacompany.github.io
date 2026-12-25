// 홈 첫 화면: 원본 | 완성 비교 영상과 타임라인. reel.mp4의 왼쪽 절반이 원본, 오른쪽 절반이 완성본이라 늘 같은 순간을 보여 줘요.
(() => {
  const box = document.getElementById('reel'), tl = document.getElementById('tl'), play = document.getElementById('play');
  const v = box.querySelector('video'), c = box.querySelector('canvas'), g = c.getContext('2d'), range = box.querySelector('input');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 540, H = 960, LEN = 12, REST = .34;
  let split = REST, want = !calm, seen = true, sweep = calm ? 0 : -1;
  const set = x => { split = x; range.value = Math.round(x * 100); box.style.setProperty('--x', x); };
  const draw = () => {
    if (v.readyState < 2) return;
    const x = Math.round(W * split);
    if (x > 0) g.drawImage(v, 0, 0, x, H, 0, 0, x, H);
    if (x < W) g.drawImage(v, W + x, 0, W - x, H, x, 0, W - x, H);
    box.classList.add('on'); tl.style.setProperty('--t', v.currentTime / LEN);
  };
  const loop = now => {
    if (sweep) {                                     // 처음 한 번: 원본에서 완성으로 선이 지나가요
      if (sweep < 0 && v.readyState >= 2 && !v.paused) sweep = now;
      if (sweep > 0) { const p = Math.min(1, Math.max(0, (now - sweep - 700) / 1300)), e = 1 - (1 - p) ** 3; set(1 - (1 - REST) * e); if (p === 1) sweep = 0; }
    }
    draw(); if (!v.paused) requestAnimationFrame(loop);
  };
  const run = () => { if (want && seen) v.play().catch(() => { want = false; label(); }); else v.pause(); };
  const label = () => { play.textContent = want ? '멈추기' : '재생하기'; };
  v.addEventListener('play', () => requestAnimationFrame(loop));
  v.addEventListener('seeked', draw); v.addEventListener('loadeddata', draw);
  range.addEventListener('input', () => { sweep = 0; set(range.value / 100); draw(); });
  play.hidden = false; label();
  play.onclick = () => { want = !want; label(); run(); };
  tl.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; sweep = 0; if (split > .5) set(REST); v.currentTime = +b.dataset.t; });
  if (calm) v.addEventListener('loadedmetadata', () => { v.currentTime = 8.2; }, { once: true });
  if (v.readyState >= 1 && calm) v.currentTime = 8.2;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(box);
  // 만드는 순서: 넓은 화면에서는 늘 하나가 열려 있어요 (화면 그림 자리가 비지 않게)
  const wide = matchMedia('(min-width:901px)'), all = [...document.querySelectorAll('.walk details')];
  all.forEach(d => d.querySelector('summary').addEventListener('click', e => {
    if (d.open && wide.matches) return e.preventDefault();
    if (!d.open) all.forEach(o => { if (o !== d) o.open = false; });
  }));
})();
