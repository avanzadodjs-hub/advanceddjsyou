
document.addEventListener("DOMContentLoaded", () => {
  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => entry.isIntersecting && entry.target.classList.add("active"));
  }, { threshold: 0.16 });
  reveals.forEach(el => observer.observe(el));

  // Year
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Hamburger + Drawer
  const btn = document.getElementById("hamburger");
  const drawer = document.getElementById("drawer");
  const overlay = document.getElementById("overlay");
  const closeBtn = document.getElementById("closeDrawer");
  const toggleDrawer = (open) => {
    if (!drawer || !overlay || !btn) return;
    drawer.classList.toggle("open", open);
    overlay.classList.toggle("show", open);
    overlay.hidden = !open;
    btn.classList.toggle("active", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  };
  if (btn && drawer && overlay) {
    btn.addEventListener("click", () => toggleDrawer(!drawer.classList.contains("open")));
    overlay.addEventListener("click", () => toggleDrawer(false));
    if (closeBtn) closeBtn.addEventListener("click", () => toggleDrawer(false));
    document.querySelectorAll(".drawer-link").forEach(a => a.addEventListener("click", () => toggleDrawer(false)));
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleDrawer(false); });
  }

  // Bottom Player with WaveSurfer
  const TRACKS = (window.ADJS_TRACKS || []).map((name, i) => ({
    file: `assets/music/${name}`,
    title: name.replace(/_/g, " ").replace(/\.mp3$/i, ""),
  }));
  let current = 0;
  const titleEl = document.getElementById("trackTitle");
  const seek = document.getElementById("seek");
  const vol = document.getElementById("volume");
  const playBtn = document.getElementById("playPauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  const ws = WaveSurfer.create({
    container: '#waveform',
    height: 32,
    waveColor: '#9ad7ff',
    progressColor: '#00fff5',
    cursorColor: '#fff',
    barWidth: 2,
    barGap: 2,
    responsive: true,
    normalize: true,
  });

  const loadTrack = (idx) => {
    if (!TRACKS.length) return;
    current = (idx + TRACKS.length) % TRACKS.length;
    const t = TRACKS[current];
    ws.load(t.file);
    if (titleEl) titleEl.textContent = t.title;
    if (seek) seek.value = 0;
  };

  // Events
  ws.on('ready', () => {
    ws.setVolume(parseFloat(vol?.value || 1));
  });
  ws.on('audioprocess', () => {
    if (!seek) return;
    const p = ws.getCurrentTime() / (ws.getDuration() || 1);
    seek.value = Math.floor(p * 100);
  });
  ws.on('finish', () => {
    nextBtn?.click();
  });

  playBtn?.addEventListener('click', () => {
    ws.playPause();
    playBtn.textContent = ws.isPlaying() ? "⏸️" : "▶️";
  });
  vol?.addEventListener('input', () => {
    ws.setVolume(parseFloat(vol.value));
  });
  seek?.addEventListener('input', () => {
    const p = parseInt(seek.value, 10) / 100;
    ws.seekTo(p);
  });
  prevBtn?.addEventListener('click', () => {
    loadTrack(current - 1);
    ws.play();
    playBtn.textContent = "⏸️";
  });
  nextBtn?.addEventListener('click', () => {
    loadTrack(current + 1);
    ws.play();
    playBtn.textContent = "⏸️";
  });

  // Init
  loadTrack(0);
});
