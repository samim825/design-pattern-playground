import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { useLearnerProgress } from '@/hooks/useLearnerProgress'
import { useLang } from '@/i18n'
import { formatNumber } from '@/lib/format'
import { patterns } from '@/patterns/registry'
import { CATEGORIES, type Category } from '@/types/pattern'

const categoryStyle: Record<Category, { icon: string; bar: string }> = {
  creational: { icon: '🏭', bar: 'bg-mustard' },
  structural: { icon: '🧩', bar: 'bg-jade' },
  behavioral: { icon: '💬', bar: 'bg-chili' },
}

/** Pattern list grouped by category, with the learner's stars. Rendered inside the desktop aside and the mobile drawer. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation()
  const lang = useLang()
  const { byId } = useLearnerProgress()

  return (
    <nav aria-label={t('nav.patterns')} className="flex flex-col gap-4 p-4 pb-10">
      <NavLink
        to="/"
        end
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-2 rounded-xl border-2 border-edge px-3 py-2 text-sm font-bold shadow-hard-sm transition-colors ${
            isActive ? 'bg-bottle text-cream' : 'bg-card text-ink hover:bg-paper'
          }`
        }
      >
        <span aria-hidden="true">🏠</span> {t('nav.home')}
      </NavLink>

      {CATEGORIES.map((category) => {
        const items = patterns.filter((p) => p.category === category)
        const done = items.filter((p) => byId[p.id]?.done).length
        return (
          <div key={category} className="overflow-hidden rounded-xl border-2 border-edge bg-card shadow-hard">
            <div className={`h-1.5 ${categoryStyle[category].bar}`} aria-hidden="true" />
            <div className="flex items-center gap-2 px-3 pt-2.5 pb-1.5">
              <span aria-hidden="true">{categoryStyle[category].icon}</span>
              <h3 className="font-display text-base leading-tight font-bold text-ink">{t(`category.${category}`)}</h3>
              <span
                className="ml-auto font-mono text-xs font-bold text-chili tabular-nums"
                title={t('nav.categoryProgress', { done: formatNumber(done, lang), total: formatNumber(items.length, lang) })}
              >
                {formatNumber(done, lang)}/{formatNumber(items.length, lang)}
              </span>
            </div>
            <ul className="flex flex-col gap-0.5 px-2 pb-2">
              {items.map((p) => {
                const progress = byId[p.id]
                return (
                  <li key={p.id}>
                    <NavLink
                      to={`/patterns/${p.id}`}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-lg border-2 px-2 py-1 text-sm font-semibold transition-colors ${
                          isActive ? 'border-chili bg-chili/10 font-bold text-ink' : 'border-transparent text-ink hover:bg-ink/5'
                        }`
                      }
                    >
                      <span aria-hidden="true" className="w-5 text-center">
                        {p.icon}
                      </span>
                      <span className="truncate">{p.content.en.title}</span>
                      {progress && progress.stars > 0 && (
                        <span
                          className={`ml-auto shrink-0 font-mono text-[11px] font-bold tabular-nums ${progress.done ? 'text-jade' : 'text-ink-soft'}`}
                          title={t('nav.stars', { stars: formatNumber(progress.stars, lang) })}
                        >
                          {progress.done ? '✓ ' : ''}★{formatNumber(progress.stars, lang)}
                        </span>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}
