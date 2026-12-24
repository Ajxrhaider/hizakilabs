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
  const update = () => {
    const query = input.value.trim().toLocaleLowerCase();
    let visible = 0;
    items.forEach(item => { item.hidden = !item.textContent.toLocaleLowerCase().includes(query); if (!item.hidden) visible++; });
    count.textContent = `${visible} ${visible === 1 ? 'page' : 'pages'} found`;
    empty.hidden = visible !== 0;
  };
  const open = () => { if (dialog.open || document.querySelector('[role="dialog"][aria-modal="true"][aria-hidden="false"]')) return; input.value = ''; update(); dialog.showModal(); input.focus(); };
  launch.addEventListener('click', open);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); dialog.close(); } });
  input.addEventListener('input', update);
  dialog.addEventListener('close', () => launch.focus());
  // Wait until the matching server-rendered React tree has had time to hydrate.
  window.addEventListener('load', () => setTimeout(() => { shell.hidden = false; }, 300), {once:true});
  const keys = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  const bonus = ['h','i','z','a','k','i'];
  let sequence = [], letters = [];
  document.addEventListener('keydown', event => {
    const target = event.target;
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || dialog.open || target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) { sequence = []; letters = []; return; }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    sequence.push(key); sequence = sequence.slice(-keys.length);
    letters.push(key); letters = letters.slice(-bonus.length);
    if (sequence.join('|') === keys.join('|')) { document.documentElement.classList.toggle('studio-signal'); sequence = []; }
    if (letters.join('|') === bonus.join('|')) { document.documentElement.classList.toggle('studio-afterglow'); letters = []; }
  });
})();
