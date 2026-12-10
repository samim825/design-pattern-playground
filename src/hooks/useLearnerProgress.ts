/**
 * The learner's progress across every pattern game, read from the per-pattern saves
 * (`dpp-<id>-game`, written by useGameProgress). Re-reads when a game saves in this tab
 * (PROGRESS_EVENT) or another tab (`storage`).
 */
import { useMemo, useSyncExternalStore } from 'react'
import { PROGRESS_EVENT } from '@/components/game/state'
import { patterns } from '@/patterns/registry'

export const gameKey = (id: string) => `dpp-${id}-game`

export interface PatternProgress {
  /** Stars over all 3 levels, 0–9. */
  stars: number
  /** Level 3 finished. */
  done: boolean
}

function subscribe(onChange: () => void) {
  window.addEventListener(PROGRESS_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** A string snapshot keeps useSyncExternalStore stable between renders. */
function snapshot(): string {
  try {
    return patterns.map((p) => localStorage.getItem(gameKey(p.id)) ?? '').join('\u0000')
  } catch {
    return ''
  }
}

function parse(raw: string): PatternProgress {
  try {
    const saved = JSON.parse(raw) as { stars?: Record<string, number> } | null
    const stars = saved?.stars ?? {}
    const total = [1, 2, 3].reduce((sum, l) => sum + (Number(stars[l]) || 0), 0)
    return { stars: Math.min(total, 9), done: (Number(stars[3]) || 0) > 0 }
  } catch {
    return { stars: 0, done: false }
  }
}

export function useLearnerProgress() {
  const snap = useSyncExternalStore(subscribe, snapshot, () => '')
  return useMemo(() => {
    const raws = snap.split('\u0000')
    const byId: Record<string, PatternProgress> = {}
    patterns.forEach((p, i) => {
      byId[p.id] = parse(raws[i] ?? '')
    })
    const done = patterns.filter((p) => byId[p.id].done).length
    const started = patterns.some((p) => byId[p.id].stars > 0)
    const next = patterns.find((p) => !byId[p.id].done)
    return { byId, done, total: patterns.length, started, next }
  }, [snap])
}
