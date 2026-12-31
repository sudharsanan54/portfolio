// The address says what is showing: #work is a panel's reading side, and #work-programmer is one of its records.
// Every control is a plain link, and the styles open the right panel and side. This adds what styles can't:
// marking the current links, keeping the switch on the open panel, and scrolling to its top.
const panels = [...document.querySelectorAll<HTMLElement>('.panel')];
const read = document.querySelector<HTMLAnchorElement>('#read');
const data = document.querySelector<HTMLAnchorElement>('#data');

function update() {
  const target = document.getElementById(location.hash.slice(1));
  const open = target?.closest<HTMLElement>('.panel') ?? panels[0];
  if (!open || !read || !data) return;

  const records = [...open.querySelectorAll<HTMLElement>('.record')];
  const chosen = target?.closest<HTMLElement>('.record');
  const record = chosen ?? records[0];

  // The turn runs outwards from the open panel, like a hand along the fold.
  panels.forEach((panel, i) => {
    panel.style.setProperty('--delay', `${Math.abs(i - panels.indexOf(open)) * 0.05}s`);
  });
  open.querySelectorAll('.picks a').forEach((pick, i) => mark(pick, records[i] === record));

  read.href = `#${open.id}`;
  data.href = `#${record?.id}`;
  mark(read, !chosen);
  mark(data, !!chosen);

  open.querySelectorAll('.inside').forEach((side) => (side.scrollTop = 0));
  // The browser may jump to the record after this runs. Make it stop at the top of the panel, above the picks.
  if (chosen?.offsetParent) {
    const above = chosen.getBoundingClientRect().top - open.getBoundingClientRect().top;
    chosen.style.scrollMarginTop = `${above}px`;
  }
  if (target && matchMedia('(max-width: 980px)').matches) open.scrollIntoView();
}

function mark(link: Element, current: boolean) {
  if (current) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
}

addEventListener('hashchange', update);
// Once now to mark the links, and again when the browser has found its target and the record can be measured.
addEventListener('load', update);
update();
