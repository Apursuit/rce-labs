const themeStorageKey = 'rce-labs-theme';
const root = document.documentElement;

try {
  const savedTheme = localStorage.getItem(themeStorageKey);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.dataset.theme = savedTheme;
  }
} catch {
  // The system theme still works when local storage is unavailable.
}

function setupThemeToggle() {
  const button = document.querySelector('.theme-toggle');
  const preference = window.matchMedia('(prefers-color-scheme: dark)');

  function browserTheme() {
    return preference.matches ? 'dark' : 'light';
  }

  function nextTheme() {
    const current = root.dataset.theme || browserTheme();
    return current === 'dark' ? 'light' : 'dark';
  }

  function updateLabel() {
    const label = nextTheme() === 'dark' ? '切换到深色主题' : '切换到浅色主题';
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  button.addEventListener('click', () => {
    const next = nextTheme();
    if (next === browserTheme()) {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = next;
    }

    try {
      if (root.dataset.theme) {
        localStorage.setItem(themeStorageKey, next);
      } else {
        localStorage.removeItem(themeStorageKey);
      }
    } catch {
      // Switching still works when the browser blocks local storage.
    }
    updateLabel();
  });

  preference.addEventListener('change', updateLabel);
  updateLabel();
  button.hidden = false;
}

async function copyCommand(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
    }
  }
}

function addCopyButton(pre) {
  const wrapper = document.createElement('div');
  wrapper.className = 'code-block';
  pre.before(wrapper);
  wrapper.append(pre);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';
  button.textContent = '复制';
  button.setAttribute('aria-label', '复制命令');
  button.setAttribute('aria-live', 'polite');
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const copied = await copyCommand(pre.textContent);
      button.textContent = copied ? '已复制' : '请手动复制';
    } catch {
      button.textContent = '请手动复制';
    }
    button.disabled = false;
    button.focus({ preventScroll: true });
    window.setTimeout(() => {
      button.textContent = '复制';
    }, 1800);
  });
  wrapper.append(button);
}

document.addEventListener('DOMContentLoaded', () => {
  setupThemeToggle();
  document.querySelectorAll('pre').forEach(addCopyButton);
});
