const $ = (s) => document.querySelector(s);
const nav = $('#nav'), menu = $('#menu'), theme = $('#theme');

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', false);
}));

function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.textContent = dark ? 'Light mode' : 'Dark mode';
}
setTheme(matchMedia('(prefers-color-scheme: dark)').matches);
theme.addEventListener('click', () =>
  setTheme(!document.documentElement.classList.contains('dark')));

const steps = document.querySelectorAll('.flow button');
steps.forEach(btn => btn.addEventListener('click', () => {
  steps.forEach(b => b.setAttribute('aria-pressed', b === btn));
  $('#flow-info').textContent = btn.dataset.info;
}));

$('#copy').addEventListener('click', async (e) => {
  try {
    await navigator.clipboard.writeText('chetankumarguguloth@gmail.com');
    e.target.textContent = 'Email copied';
  } catch {
    e.target.textContent = 'Copy failed, select the address above';
  }
});

$('#year').textContent = new Date().getFullYear();
