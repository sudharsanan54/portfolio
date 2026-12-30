// The address says what is showing: #work is a panel's reading side, and #work-programmer is one of its records.
// Every control is a plain link, so this only has to draw the current address.
const leaflet = document.querySelector<HTMLElement>('.leaflet');
const panels = [...document.querySelectorAll<HTMLElement>('.panel')];
const read = document.querySelector<HTMLAnchorElement>('#read');
const data = document.querySelector<HTMLAnchorElement>('#data');

function draw() {
  const target = document.getElementById(location.hash.slice(1));
  const open = target?.closest<HTMLElement>('.panel') ?? panels[0];
  if (!leaflet || !open || !read || !data) return;

  const records = [...open.querySelectorAll<HTMLElement>('.record')];
  const chosen = target?.closest<HTMLElement>('.record');
  const record = chosen ?? records[0];

  // The turn runs outwards from the open panel, like a hand along the fold.
  panels.forEach((panel, i) => {
    panel.classList.toggle('open', panel === open);
    panel.style.setProperty('--delay', `${Math.abs(i - panels.indexOf(open)) * 0.05}s`);
  });
  records.forEach((r) => r.classList.toggle('chosen', r === record));
  open.querySelectorAll('.picks a').forEach((pick, i) => mark(pick, records[i] === record));
  leaflet.classList.toggle('over', !!chosen);

  read.href = `#${open.id}`;
  data.href = `#${record?.id}`;
  mark(read, !chosen);
  mark(data, !!chosen);

  open.querySelectorAll('.inside').forEach((side) => (side.scrollTop = 0));
  // The browser may jump to the record after this runs. Make it stop at the top of the panel, above the picks.
  if (chosen) {
    const above = chosen.getBoundingClientRect().top - open.getBoundingClientRect().top;
    chosen.style.scrollMarginTop = `${above}px`;
  }
  if (target && matchMedia('(max-width: 980px)').matches) open.scrollIntoView();
}

function mark(link: Element, current: boolean) {
  if (current) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
}

addEventListener('hashchange', draw);
draw();
