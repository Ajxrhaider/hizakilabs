/** Progressive navigation and lightweight keyboard interactions. */
(() => {
  const shell = document.querySelector('.explore-shell');
  const dialog = document.querySelector('#explore-dialog');
  if (!shell || !dialog || typeof dialog.showModal !== 'function') return;
  const launch = shell.querySelector('.explore-launch');
  const close = shell.querySelector('.explore-close');
  const input = shell.querySelector('#explore-search');
  const items = [...shell.querySelectorAll('.explore-list li')];
  const count = shell.querySelector('.explore-count');
  const empty = shell.querySelector('.explore-empty');
  let restoreFocus = true;
  const update = () => {
    // Match all search words in any order, just like the project directory.
    const terms = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    items.forEach(item => { const text = item.textContent.toLocaleLowerCase(); item.hidden = !terms.every(term => text.includes(term)); if (!item.hidden) visible++; });
    count.textContent = `${visible} ${visible === 1 ? 'page' : 'pages'} found`;
    empty.hidden = visible !== 0;
  };
  const open = () => { if (dialog.open || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"][aria-hidden="false"]')) return; input.value = ''; update(); dialog.showModal(); input.focus(); };
  launch.addEventListener('click', open);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target.closest('a[href]')) { restoreFocus = false; dialog.close(); }
    else if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); dialog.close(); } });
  input.addEventListener('input', update);
  dialog.addEventListener('close', () => { if (restoreFocus) launch.focus(); restoreFocus = true; });
  // Wait until the matching server-rendered React tree has had time to hydrate.
  window.addEventListener('load', () => setTimeout(() => { shell.hidden = false; }, 300), {once:true});
  // A private, self-contained moment; no media, network calls or persistent state.
  function showStudioMoment() {
    if (document.querySelector('.studio-moment') || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"][aria-hidden="false"]')) return;
    const previous = document.activeElement;
    const scene = document.createElement('dialog');
    scene.className = 'studio-moment';
    scene.setAttribute('aria-labelledby', 'studio-moment-title');
    scene.setAttribute('aria-describedby', 'studio-moment-description');
    scene.innerHTML = `<div class="studio-moment__frame">
      <div class="studio-moment__top"><span>HIZAKI LABS / CLASSIFIED TRANSMISSION</span><button type="button" class="studio-moment__close" aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
      <div class="studio-moment__grid" aria-hidden="true"></div>
      <div class="studio-moment__orb" aria-hidden="true"><span>✳</span></div>
      <div class="studio-moment__content"><p class="studio-moment__signal">✦ &nbsp; SECRET LEVEL UNLOCKED &nbsp; / &nbsp; PLAYER 01</p>
      <h2 id="studio-moment-title">REALITY<br><em>HAS LEFT<br>THE CHAT.</em></h2>
      <p class="studio-moment__lead">Achievement unlocked: <strong>professional button masher.</strong></p>
      <p id="studio-moment-description">You found the secret. Somewhere, a developer is dramatically removing sunglasses. Somewhere else, a rubber duck nods in approval.</p>
      <div class="studio-moment__terminal" aria-label="Mission status"><span>✳ CURIOSITY.EXE</span><span>POWER LEVEL / UNREASONABLY HIGH</span></div>
      <div class="studio-moment__actions"><button type="button" class="studio-moment__bonus" aria-expanded="false" aria-controls="studio-moment-extra">One more thing ✳</button>
      <button type="button" class="studio-moment__return">Return to reality <span aria-hidden="true">↗</span></button></div>
      <p class="studio-moment__extra" id="studio-moment-extra" hidden>Plot twist: the real cheat code was touching grass. Just kidding. Deploy on Friday. ✨</p></div>
      <div class="studio-moment__footer"><span>THANKS FOR EXPLORING / HIZAKI LABS</span><span>CONTINUE? ALWAYS.</span></div></div>`;
    document.body.append(scene);
    const dismiss = () => scene.close();
    scene.querySelector('.studio-moment__close').addEventListener('click', dismiss);
    scene.querySelector('.studio-moment__return').addEventListener('click', dismiss);
    const bonusButton = scene.querySelector('.studio-moment__bonus');
    bonusButton.addEventListener('click', () => { const extra = scene.querySelector('.studio-moment__extra'); extra.hidden = !extra.hidden; bonusButton.setAttribute('aria-expanded', String(!extra.hidden)); });
    scene.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); dismiss(); } });
    scene.addEventListener('close', () => { scene.remove(); if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); }, {once:true});
    try { scene.showModal(); scene.querySelector('.studio-moment__return').focus(); } catch { scene.remove(); }
  }
  const keys = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  const bonus = ['h','i','z','a','k','i'];
  let sequence = [], letters = [];
  document.addEventListener('keydown', event => {
    const target = event.target;
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || dialog.open || target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) { sequence = []; letters = []; return; }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    sequence.push(key); sequence = sequence.slice(-keys.length);
    letters.push(key); letters = letters.slice(-bonus.length);
    if (sequence.join('|') === keys.join('|')) { showStudioMoment(); sequence = []; }
    if (letters.join('|') === bonus.join('|')) { document.documentElement.classList.toggle('studio-afterglow'); letters = []; }
  });
})();
