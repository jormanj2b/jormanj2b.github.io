(() => {
  const root = document.documentElement;
  const defaultTheme = document.currentScript?.dataset.defaultTheme;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'jb_theme';
  let preference;

  try {
    preference = localStorage.getItem(storageKey);
  } catch {
    // El tema del sistema sigue disponible si el almacenamiento está bloqueado.
  }

  let themeButtons = [];

  function applyTheme() {
    const theme = preference === 'day' || preference === 'night'
      ? preference
      : defaultTheme || (systemTheme.matches ? 'night' : 'day');

    if (theme === 'night') root.dataset.theme = 'night';
    else delete root.dataset.theme;

    themeColor.content = theme === 'night' ? '#2A2F3A' : '#C8C6C0';
    themeButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.jbTheme === theme));
    });
  }

  applyTheme();
  systemTheme.addEventListener('change', applyTheme);

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('.theme-picker');
    themeButtons = Array.from(picker.querySelectorAll('[data-jb-theme]'));
    themeButtons.forEach(button => {
      button.addEventListener('click', () => {
        preference = button.dataset.jbTheme;
        try {
          localStorage.setItem(storageKey, preference);
        } catch {
          // La elección se aplica igualmente durante esta visita.
        }
        applyTheme();
      });
    });
    applyTheme();
    picker.hidden = false;
  });
})();
