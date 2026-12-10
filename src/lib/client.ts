const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
  Array.from(document.querySelectorAll<T>(selector));
const root = document.documentElement;
const theme = get('#theme');
function updateThemeLabel() {
  const label = root.dataset.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
  theme.setAttribute('aria-label', label);
  theme.title = label;
}
updateThemeLabel();
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem('loccle-theme', root.dataset.theme);
  } catch {}
  updateThemeLabel();
};

const menu = get('#menu');
const sidebar = get('#sidebar');
const wide = matchMedia('(min-width: 941px)');
function toggleMenu(open: boolean) {
  document.body.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  get('main').inert = open;
  get('header').inert = open;
  if (open) get('#drawer-close').focus();
  else if (!wide.matches) menu.focus();
}
menu.onclick = () => toggleMenu(true);
get('#drawer-close').onclick = get('#scrim').onclick = () => toggleMenu(false);
wide.onchange = () => {
  if (document.body.classList.contains('menu-open')) toggleMenu(false);
};
const active = sidebar.querySelector<HTMLElement>('[aria-current]');
if (active && active.offsetTop > sidebar.clientHeight - 60) sidebar.scrollTop = active.offsetTop - 170;

const tabs = all<HTMLButtonElement>('[role=tab]');
tabs.forEach((button, i) => {
  button.onclick = () => {
    tabs.forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab === button));
      tab.tabIndex = tab === button ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')!)!.hidden = tab !== button;
    });
    get('.filename').textContent = i === 0 ? 'src/main.rs' : 'Terminal';
  };
  button.onkeydown = (event) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const target = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - i];
      target.focus();
      target.click();
    }
  };
});

all('.prose pre').forEach((pre) => {
  const wrapper = document.createElement('div');
  wrapper.className = 'codebox';
  const bar = document.createElement('div');
  bar.className = 'code-head';
  bar.textContent = pre.dataset.language || 'Code';
  bar.append(get<HTMLTemplateElement>('#copy-template').content.cloneNode(true));
  pre.replaceWith(wrapper);
  wrapper.append(bar, pre);
});
let clearToast: number;
const toast = get('#toast');
all('.copy').forEach((btn) => {
  btn.onclick = async () => {
    const content = btn.dataset.page ?? btn.closest('.codebox')?.querySelector('pre code')?.textContent;
    const panel = btn.closest('.example-box')?.querySelector('[role=tabpanel]:not([hidden]) code');
    try {
      await navigator.clipboard.writeText(panel?.textContent ?? content ?? '');
      get('#toast span').textContent = btn.dataset.page ? 'Page copied as Markdown' : 'Code copied';
    } catch {
      get('#toast span').textContent = 'Clipboard unavailable';
    }
    toast.classList.add('visible');
    clearTimeout(clearToast);
    clearToast = window.setTimeout(() => toast.classList.remove('visible'), 2100);
  };
});
const toc = all<HTMLAnchorElement>('.toc a');
if (toc.length) {
  const headings = all('.prose h2');
  const update = () => {
    const current = Math.max(0, headings.filter((el) => el.getBoundingClientRect().top < 148).length - 1);
    toc.forEach((link, i) => link.classList.toggle('current', i === current));
  };
  update();
  addEventListener('scroll', update, { passive: true });
  all('.mobile-toc a').forEach(
    (link) =>
      (link.onclick = () => {
        get<HTMLDetailsElement>('.mobile-toc').open = false;
      }),
  );
}

type Entry = { title: string; href: string; section: string; text: string; group: string };
let entries: Entry[] = [];
let cursor = 0;
const dialog = get<HTMLDialogElement>('#search');
const input = get<HTMLInputElement>('#search input');
const matches = get('#matches');
const searchButton = get('.search-open');
if (/Mac|iPhone|iPad/.test(navigator.platform)) get('.search-open kbd').textContent = '⌘ K';
function selectItem(index: number, scroll = false) {
  const links = all('#matches a');
  if (!links.length) return;
  cursor = (index + links.length) % links.length;
  links.forEach((el, i) => el.classList.toggle('picked', i === cursor));
  if (scroll) links[cursor].scrollIntoView({ block: 'nearest' });
}
function renderMatches() {
  const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const popular = ['/quickstart/', '/installation/', '/sdk/agent/', '/cli/usage/', '/reference/commands/'];
  const results = entries
    .map((entry) => {
      const { title, group, section, text, href } = entry;
      const score = words.length
        ? words.reduce(
            (total, word) => {
              const fields = [title, section, group, text];
              const n = fields.findIndex((value) => value.toLowerCase().includes(word));
              return n === -1 ? -Infinity : total + [15, 12, 7, 3][n];
            },
            section ? 0 : 1,
          )
        : popular.includes(href)
          ? 10 - popular.indexOf(href)
          : 0;
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
  matches.replaceChildren();
  if (!results.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No matches. Try “agent”, “tools”, or “mode”.';
    matches.append(empty);
  }
  results.forEach(({ entry }, i) => {
    const link = document.createElement('a');
    link.href = entry.href;
    const label = document.createElement('small');
    label.textContent = entry.group;
    const name = document.createElement('strong');
    name.textContent = [entry.title, entry.section].filter(Boolean).join(' / ');
    const excerpt = document.createElement('span');
    const at = entry.text.toLowerCase().indexOf(words[0] || '');
    excerpt.textContent = (at > 24 ? '…' : '') + entry.text.slice(Math.max(0, at - 24));
    link.append(label, name, excerpt);
    link.onpointermove = () => selectItem(i);
    link.onfocus = () => selectItem(i, true);
    link.onclick = () => dialog.close();
    matches.append(link);
  });
  matches.scrollTop = 0;
  selectItem(0);
}
async function openSearch() {
  if (document.body.classList.contains('menu-open')) toggleMenu(false);
  dialog.showModal();
  input.value = '';
  input.focus();
  if (!entries.length) {
    matches.textContent = 'Loading documentation…';
    try {
      const response = await fetch('/search.json');
      entries = await response.json();
    } catch {
      matches.textContent = 'Search is unavailable. Reopen to try again.';
      return;
    }
  }
  renderMatches();
}
searchButton.onclick = openSearch;
get('.search-line button').onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
input.oninput = renderMatches;
input.onkeydown = (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    selectItem(cursor + (e.key === 'ArrowDown' ? 1 : -1), true);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    all('#matches a')[cursor]?.click();
  }
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialog.open && document.body.classList.contains('menu-open')) toggleMenu(false);
  if (
    ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') ||
    (e.key === '/' && !dialog.open && !e.ctrlKey && !e.metaKey)
  ) {
    e.preventDefault();
    if (dialog.open) dialog.close();
    else openSearch();
  }
});
