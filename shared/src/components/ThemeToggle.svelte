<script lang="ts">
import { Moon, Sun } from '@lucide/svelte';
import type { Locale } from '../utils/i18n';
import { uiStrings } from '../utils/ui-strings';

let { locale = 'en' }: { locale?: Locale } = $props();
const ui = $derived(uiStrings(locale));
let isDark = $state(false);

$effect(() => {
  isDark = document.documentElement.classList.contains('dark');
});

function toggle() {
  isDark = !isDark;
  document.documentElement.classList.toggle('dark', isDark);
  const theme = isDark ? 'dark' : 'light';

  // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API lacks broad browser support
  document.cookie = `theme=${theme}; path=/; max-age=31536000; SameSite=Lax`;

  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
}
</script>

<button
  onclick={toggle}
  class="theme-toggle"
  aria-label={ui(isDark ? 'lightMode' : 'darkMode')}
  type="button"
>
  {#if isDark}
    <Sun size={20} />
  {:else}
    <Moon size={20} />
  {/if}
</button>

<style>
  .theme-toggle {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0.5rem;
    border: 1px solid var(--color-border);
    border-radius: var(--button-radius);
    background: transparent;
    color: var(--color-text);
    cursor: pointer;
    transition: background-color var(--transition-fast), border-color var(--transition-fast);
  }

  /* The global max-width: 100% would let the icon collapse in a narrow navbar. */
  .theme-toggle :global(svg) {
    flex-shrink: 0;
    max-width: none;
  }

  .theme-toggle:hover {
    background: var(--color-bg-secondary);
    border-color: var(--color-border-secondary);
  }
</style>
