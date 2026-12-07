import { useEffect, useState, useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Theme = 'system' | 'light' | 'dark'

const root = document.documentElement
const storageKey = 'ether-theme'
const systemScheme = window.matchMedia('(prefers-color-scheme: dark)')

function normalizeTheme(value: string | null | undefined): Theme {
  return value === 'light' || value === 'dark' ? value : 'system'
}

function subscribeToSystemScheme(listener: () => void) {
  systemScheme.addEventListener('change', listener)
  return () => systemScheme.removeEventListener('change', listener)
}

function isSystemDark() {
  return systemScheme.matches
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => normalizeTheme(root.dataset.theme))
  const systemDark = useSyncExternalStore(subscribeToSystemScheme, isSystemDark)
  const dark = theme === 'dark' || (theme === 'system' && systemDark)
  const Icon = dark ? Sun : Moon

  function applyTheme(nextTheme: Theme) {
    root.dataset.theme = nextTheme
    setTheme(nextTheme)
  }

  useEffect(() => {
    function syncTheme(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return

      try {
        const storage = window.localStorage
        if (event.storageArea === storage) applyTheme(normalizeTheme(storage.getItem(storageKey)))
      } catch {
        // Storage may be unavailable in this session.
      }
    }

    window.addEventListener('storage', syncTheme)
    return () => window.removeEventListener('storage', syncTheme)
  }, [])

  function toggleTheme() {
    const nextTheme = dark ? 'light' : 'dark'
    applyTheme(nextTheme)
    try {
      window.localStorage.setItem(storageKey, nextTheme)
    } catch {
      // The selected theme still applies to the current page.
    }
  }

  return (
    <Button type="button" variant="outline" size="icon" aria-label="Tema escuro" aria-pressed={dark}
      title={dark ? 'Ativar tema claro' : 'Ativar tema escuro'} onClick={toggleTheme}>
      <Icon className="size-5" aria-hidden="true" />
    </Button>
  )
}
