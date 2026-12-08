import { AnimatePresence, motion } from 'framer-motion'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { ChoiceButton, GameHud, LevelCompleteCard, MissionBanner, NewCodeChip, Recap } from '@/components/game'
import { type Level, starsFor, useGameProgress, useShake } from '@/components/game/state'
import { Button } from '@/components/ui/Button'
import { StepControls } from '@/components/ui/StepControls'
import { Caption, Connector, Node, Packet, Stage, StatusDot } from '@/components/visual'
import { type PlayerStep, useStepPlayer } from '@/hooks/useStepPlayer'
import { formatNumber, formatTaka } from '@/lib/format'
import { fill } from '@/lib/template'
import type { CodeView, Lang, VisualProps } from '@/types/pattern'
import type { TemplateMethodContent } from './content.en'

/*
 * "Karim mama's cha stall by Dhanmondi Lake": a 3-level game.
 *   Level 1  no pattern: makeCha() and makeCoffee() each spell out all 4 steps. A change arrives each turn and
 *            the learner makes it by hand; a fix in one copy only, a copy in the wrong order or a missing if
 *            serves a bad cup (`without`)
 *   Level 2  Template Method: HotDrink.prepare() runs boil → brew → pour → extras; the learner picks what
 *            Coffee writes, where the filter goes and how the hook skips a step (`main`)
 *   Level 3  the learner builds LemonCha (2 questions): 1 new class, 0 lines of old code (`with`)
 * Every turn is a step timeline whose steps carry a snapshot of the kettle and cup, so the code panel and
 * every node stay in sync.
 */

type Labels = TemplateMethodContent['visual']
type LabelKey = keyof Labels

/* ------------------------------------------------------------------ */
/* The stall (made-up prices)                                          */
/* ------------------------------------------------------------------ */

type Drink = 'cha' | 'rong' | 'coffee' | 'lemon'
type Cls = 'Cha' | 'Coffee' | 'LemonCha'
type Who = 'rahim' | 'nusrat' | 'mitu' | 'tania'
type Row = 'boil' | 'brew' | 'pour' | 'extras'
type Recipe = 'cha' | 'coffee'
type Extra = 'milk' | 'sugar' | 'lemon'
type Brewed = 'tea' | 'coffee' | 'lemonTea'

const PRICE: Record<Drink, number> = { cha: 15, rong: 10, coffee: 40, lemon: 15 }
const CLS_OF: Record<Drink, Cls> = { cha: 'Cha', rong: 'Cha', coffee: 'Coffee', lemon: 'LemonCha' }
const DRINK_LABEL: Record<Drink, LabelKey> = { cha: 'drinkCha', rong: 'drinkRong', coffee: 'drinkCoffee', lemon: 'drinkLemon' }
const WHO_LABEL: Record<Who, LabelKey> = { rahim: 'whoRahim', nusrat: 'whoNusrat', mitu: 'whoMitu', tania: 'whoTania' }
const WHO_ICON: Record<Who, string> = { rahim: '🧔', nusrat: '🧕', mitu: '👩', tania: '👩‍🎓' }
const EXTRA_LABEL: Record<Extra, LabelKey> = { milk: 'extraMilk', sugar: 'extraSugar', lemon: 'extraLemon' }
const ROWS: Row[] = ['boil', 'brew', 'pour', 'extras']
const METHOD: Record<Row, string> = { boil: 'boilWater()', brew: 'brew()', pour: 'pourInCup()', extras: 'addExtras()' }

type L1Opt = 'fixBoth' | 'fixCha' | 'orderRight' | 'orderPourFirst' | 'rongIf' | 'rongNothing'
type L2Opt = 'brewExtras' | 'extrasOnly' | 'filterBase' | 'filterCha' | 'hookFalse' | 'ownPrepare'
type Opt = L1Opt | L2Opt
const OPT_LABEL: Record<Opt, LabelKey> = {
  fixBoth: 'optFixBoth',
  fixCha: 'optFixCha',
  orderRight: 'optOrderRight',
  orderPourFirst: 'optOrderPourFirst',
  rongIf: 'optRongIf',
  rongNothing: 'optRongNothing',
  brewExtras: 'optBrewExtras',
  extrasOnly: 'optExtrasOnly',
  filterBase: 'optFilterBase',
  filterCha: 'optFilterCha',
  hookFalse: 'optHookFalse',
  ownPrepare: 'optOwnPrepare',
}

interface Turn {
  situation: LabelKey
  ask?: LabelKey
  choices?: Opt[]
  who: Who
  drink: Drink
}

const TURNS: Record<Level, Turn[]> = {
  1: [
    { situation: 'sit1-1', ask: 'ask1-1', choices: ['fixBoth', 'fixCha'], who: 'nusrat', drink: 'coffee' },
    { situation: 'sit1-2', ask: 'ask1-2', choices: ['orderPourFirst', 'orderRight'], who: 'rahim', drink: 'coffee' },
    { situation: 'sit1-3', ask: 'ask1-3', choices: ['rongNothing', 'rongIf'], who: 'mitu', drink: 'rong' },
  ],
  2: [
    { situation: 'sit2-1', ask: 'ask2-1', choices: ['extrasOnly', 'brewExtras'], who: 'rahim', drink: 'coffee' },
    { situation: 'sit2-2', ask: 'ask2-2', choices: ['filterCha', 'filterBase'], who: 'nusrat', drink: 'coffee' },
    { situation: 'sit2-3', ask: 'ask2-3', choices: ['ownPrepare', 'hookFalse'], who: 'mitu', drink: 'rong' },
  ],
  3: [
    { situation: 'sit3-1', who: 'tania', drink: 'lemon' },
    { situation: 'sit3-2', who: 'rahim', drink: 'lemon' },
    { situation: 'sit3-3', who: 'mitu', drink: 'lemon' },
  ],
}
/** Level 1, turn 1 is a guided tutorial: the right choice is pre-selected. */
const TUTORIAL_PICK: Opt = 'fixBoth'
const LEVEL_ICON: Record<Level, string> = { 1: '📝', 2: '📋', 3: '🍋' }

const FAIL_COLOR = '#B91C1C'
const BASE_COLOR = '#0E7490'
const NEW_COLOR = '#C2410C'
const OK_COLOR = '#0b6b4f'
const ORDER_COLOR = '#7C3AED'
const HOOK_COLOR = '#A16207'

/** Cup colours (real tea and coffee shades). */
const CUP_COLOR = {
  water: '#9fd3e6',
  waterMilk: '#e7e1d2',
  tea: '#9a4a1c',
  dudhCha: '#c98d5a',
  coffee: '#3b2416',
  milkCoffee: '#8a5a3b',
  lemonTea: '#d29a2e',
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

type Kind = 'order' | 'prepare' | 'row' | 'hook' | 'skip' | 'serve' | 'end'
type NodeId = 'client' | 'recipes' | 'base' | Cls
type Fail = 'lukewarm' | 'plain' | 'sweet' | 'tap'
type RowMark = 'done' | 'skip' | 'bad'

interface Conn {
  n: 1 | 2
  up?: boolean
  text: string
  color: string
}
interface Say {
  text: string
  tone: 'in' | 'bad'
}
interface Snap {
  temp: number | null
  water: 'filtered' | 'tap' | null
  pot: Brewed | null
  cup: 'empty' | 'water' | Brewed
  extras: Extra[]
  rows: Partial<Record<Row, RowMark>>
  fail: Fail | null
}
interface GameStep extends PlayerStep {
  kind: Kind
  row?: Row
  caption: string
  cv: Record<string, string>
  node: NodeId
  conns: Conn[]
  say: Say[]
  snap: Snap
}

const DURATION: Record<Kind, number> = {
  order: 1500,
  prepare: 1900,
  row: 2000,
  hook: 2000,
  skip: 1900,
  serve: 2300,
  end: 1800,
}

const initSnap = (): Snap => ({ temp: null, water: null, pot: null, cup: 'empty', extras: [], rows: {}, fail: null })

/** Level 1, turn 2: the hand-typed makeCoffee() pours before it brews. */
const rowOrder = (level: Level, turnIdx: number, pick: Opt | null): Row[] =>
  level === 1 && turnIdx === 1 && pick === 'orderPourFirst' ? ['boil', 'pour', 'brew', 'extras'] : ROWS

/** Is the filter rule in play, and where did it go? null: no rule yet. */
function waterFor(level: Level, turnIdx: number, pick: Opt | null, cls: Cls): 'filtered' | 'tap' | null {
  if (level === 1 || (level === 2 && turnIdx === 0)) return null
  if (level === 2 && turnIdx === 1 && pick === 'filterCha') return cls === 'Cha' ? 'filtered' : 'tap'
  return 'filtered'
}

const l1Call = (d: Drink) => (d === 'coffee' ? 'makeCoffee()' : d === 'rong' ? 'makeCha(true)' : 'makeCha()')
const codeKey = (cls: Cls) => (cls === 'Cha' ? 'cha' : 'coffee')
const lower = (cls: Cls) => (cls === 'LemonCha' ? 'lemon' : codeKey(cls))

function buildSteps(level: Level, turnIdx: number, pick: Opt | null, v: Labels, lang: Lang): GameStep[] {
  if (level < 3 && !pick) return []
  const turn = TURNS[level][turnIdx]
  const d = turn.drink
  const cls = CLS_OF[d]
  const l3 = level === 3
  const out: GameStep[] = []
  let s = initSnap()
  const money = (n: number) => formatTaka(n, lang)
  const drinkName = v[DRINK_LABEL[d]]

  const add = (
    kind: Kind,
    node: NodeId,
    codeStep: string,
    opts: { caption?: string; row?: Row; conns?: Conn[]; say?: Say[]; change?: (x: Snap) => Snap } = {},
  ) => {
    if (opts.change) s = opts.change(s)
    out.push({
      id: `${kind}-${out.length}`,
      codeStep,
      duration: DURATION[kind],
      kind,
      row: opts.row,
      caption: opts.caption ?? kind,
      cv: {
        who: v[WHO_LABEL[turn.who]],
        drink: drinkName,
        price: money(PRICE[d]),
        cls,
        temp: formatNumber(s.temp ?? 100, lang),
        coins: money(s.fail ? 0 : PRICE[d]),
      },
      node,
      conns: opts.conns ?? [],
      say: opts.say ?? [],
      snap: s,
    })
  }
  const mark = (row: Row, m: RowMark) => (x: Snap) => ({ ...x, rows: { ...x.rows, [row]: m } })

  const orderCode = level === 1 ? `l1-order-${d}` : l3 ? 'w-order' : `order-${d}`
  add('order', 'client', orderCode, {
    caption: level === 1 ? 'l1-order' : 'order',
    conns: [{ n: 1, text: level === 1 ? l1Call(d) : 'prepare()', color: ORDER_COLOR }],
  })

  if (level === 1) {
    /* ---------------- level 1: the drink's own copy of the recipe ---------------- */
    const r: Recipe = d === 'coffee' ? 'coffee' : 'cha'
    for (const row of rowOrder(level, turnIdx, pick)) {
      const code = `l1-${row}-${r}`
      if (row === 'boil') {
        const temp = turnIdx === 0 && pick === 'fixCha' && r === 'coffee' ? 80 : 100
        add('row', 'recipes', code, {
          row,
          caption: temp < 100 ? 'l1-boil-cold' : 'l1-boil',
          change: (x) => ({ ...mark(row, temp < 100 ? 'bad' : 'done')(x), temp, fail: temp < 100 ? 'lukewarm' : x.fail }),
        })
      } else if (row === 'brew') {
        const late = s.cup !== 'empty'
        add('row', 'recipes', code, {
          row,
          caption: late ? 'l1-brew-late' : `l1-brew-${r}`,
          change: (x) => ({ ...mark(row, late ? 'bad' : 'done')(x), pot: r === 'coffee' ? 'coffee' : 'tea', fail: late ? 'plain' : x.fail }),
        })
      } else if (row === 'pour') {
        const early = s.pot === null
        add('row', 'recipes', code, {
          row,
          caption: early ? 'l1-pour-early' : 'l1-pour',
          change: (x) => ({ ...mark(row, early ? 'bad' : 'done')(x), cup: x.pot ?? 'water' }),
        })
      } else if (d === 'rong' && pick === 'rongIf') {
        add('row', 'recipes', code, { row, caption: 'l1-extras-skip', change: mark(row, 'skip') })
      } else {
        const sweet = d === 'rong'
        add('row', 'recipes', code, {
          row,
          caption: sweet ? 'l1-extras-sweet' : 'l1-extras',
          change: (x) => ({ ...mark(row, sweet ? 'bad' : 'done')(x), extras: ['milk', 'sugar'], fail: sweet ? 'sweet' : x.fail }),
        })
      }
    }
  } else {
    /* ---------------- levels 2-3: HotDrink.prepare() calls the steps in order ---------------- */
    const c = lower(cls)
    add('prepare', 'base', l3 ? 'w-prepare' : 'prepare')

    const water = waterFor(level, turnIdx, pick, cls)
    add('row', 'base', l3 ? 'w-boil' : 'boil', {
      row: 'boil',
      caption: water === null ? 'boil' : water === 'tap' ? 'boil-tap' : 'boil-filtered',
      change: (x) => ({ ...mark('boil', water === 'tap' ? 'bad' : 'done')(x), temp: 100, water, fail: water === 'tap' ? 'tap' : x.fail }),
    })

    const missing = level === 2 && turnIdx === 0 && pick === 'extrasOnly'
    const brewed: Brewed = cls === 'Cha' ? 'tea' : cls === 'Coffee' ? 'coffee' : 'lemonTea'
    const brewBubble: LabelKey = cls === 'Cha' ? 'brewTeaBubble' : cls === 'Coffee' ? 'brewCoffeeBubble' : 'brewLemonBubble'
    add('row', cls, missing ? 'abstract-brew' : l3 ? 'w-brew' : `${c}-brew`, {
      row: 'brew',
      caption: missing ? 'brew-missing' : `brew-${c}`,
      conns: [{ n: 2, text: 'brew()', color: missing ? FAIL_COLOR : BASE_COLOR }],
      say: [missing ? { text: v.noBrewBubble, tone: 'bad' } : { text: v[brewBubble], tone: 'in' }],
      change: (x) => ({ ...mark('brew', missing ? 'bad' : 'done')(x), pot: missing ? null : brewed, fail: missing ? 'plain' : x.fail }),
    })

    add('row', 'base', l3 ? 'w-pour' : 'pour', {
      row: 'pour',
      caption: missing ? 'pour-plain' : 'pour',
      conns: [{ n: 2, up: true, text: missing ? '∅' : `✓ ${drinkName}`, color: missing ? FAIL_COLOR : OK_COLOR }],
      change: (x) => ({ ...mark('pour', 'done')(x), cup: x.pot ?? 'water' }),
    })

    const ownPrepare = level === 2 && turnIdx === 2 && pick === 'ownPrepare'
    const wants = d !== 'rong' || ownPrepare
    if (ownPrepare) add('hook', 'base', 'prepare', { caption: 'hook-ignored' })
    else if (cls === 'Cha')
      add('hook', 'Cha', 'cha-hook', {
        caption: wants ? 'hook-cha' : 'hook-rong',
        conns: [{ n: 2, text: 'wantsExtras()', color: HOOK_COLOR }],
        say: [{ text: wants ? v.hookTrue : v.hookFalse, tone: 'in' }],
      })
    else add('hook', 'base', l3 ? 'w-hook' : 'hook', { caption: 'hook-default' })

    if (!wants) {
      add('skip', 'base', 'hook', { row: 'extras', change: mark('extras', 'skip') })
    } else {
      const sweet = d === 'rong'
      const extras: Extra[] = cls === 'LemonCha' ? ['lemon', 'sugar'] : ['milk', 'sugar']
      add('row', cls, l3 ? 'w-extras' : `${codeKey(cls)}-extras`, {
        row: 'extras',
        caption: sweet ? 'extras-sweet' : `extras-${c}`,
        conns: [{ n: 2, text: 'addExtras()', color: sweet ? FAIL_COLOR : BASE_COLOR }],
        say: [{ text: cls === 'LemonCha' ? v.extrasLemonBubble : v.extrasBubble, tone: sweet ? 'bad' : 'in' }],
        change: (x) => ({ ...mark('extras', sweet ? 'bad' : 'done')(x), extras, fail: sweet ? 'sweet' : x.fail }),
      })
    }
  }

  /* ---------------- serve ---------------- */
  const f = s.fail
  const happy: LabelKey = d === 'coffee' ? 'happyCoffee' : d === 'lemon' ? 'happyLemon' : 'happyRong'
  const react: Record<Fail, LabelKey> = { lukewarm: 'reactLukewarm', plain: 'reactPlain', sweet: 'reactSweet', tap: 'reactTap' }
  add('serve', 'client', orderCode, {
    caption: f ? `react-${f}` : 'serve',
    conns: [{ n: 1, up: true, text: `☕ ${drinkName}`, color: f ? FAIL_COLOR : OK_COLOR }],
    say: [{ text: f ? v[react[f]] : v[happy], tone: f ? 'bad' : 'in' }],
  })
  add('end', 'client', orderCode, {
    caption: f ? `l${level}-fail-${pick}` : l3 ? `l3-done-${turnIdx + 1}` : `l${level}-ok-${turnIdx + 1}`,
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Visual                                                              */
/* ------------------------------------------------------------------ */

export default function TemplateMethodVisual({ content, lang, onCodeStep, onCodeView }: VisualProps<TemplateMethodContent>) {
  const v = content.visual
  const captions: Record<string, string> = content.steps
  const label = (key: LabelKey) => v[key]
  const money = (n: number) => formatTaka(n, lang)
  const num = (n: number) => formatNumber(n, lang)

  const { progress, addCoins, completeLevel, reset: resetProgress } = useGameProgress('dpp-template-method-game')
  const shake = useShake()
  const [level, setLevel] = useState<Level>(1)
  const [turnIdx, setTurnIdx] = useState(0)
  const [results, setResults] = useState<('ok' | 'fail')[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [pick, setPick] = useState<Opt | null>(TUTORIAL_PICK) // level 1, turn 1 is a guided tutorial
  const [panel, setPanel] = useState<'q1' | 'q2' | 'ready' | null>(null)
  const [built, setBuilt] = useState(false)
  const [hint, setHint] = useState<{ key: string } | null>(null)
  const [levelDone, setLevelDone] = useState(false)
  const [lastStars, setLastStars] = useState(0)

  const turn = TURNS[level][turnIdx]
  const drink = turn.drink
  const cls = CLS_OF[drink]
  const ready = level === 3 ? built : pick !== null
  const steps = useMemo(() => (ready ? buildSteps(level, turnIdx, pick, v, lang) : []), [ready, level, turnIdx, pick, v, lang])
  const player = useStepPlayer(steps)
  const step = player.step
  const kind = step?.kind ?? null
  const busy = player.index >= 0
  const snap = step?.snap ?? initSnap()

  const lastSnap = steps.length ? steps[steps.length - 1].snap : null
  const willSucceed = Boolean(lastSnap && !lastSnap.fail)
  const outcome: 'ok' | 'fail' | null = player.done ? (willSucceed ? 'ok' : 'fail') : null
  const pendingCoins = outcome === 'ok' ? PRICE[drink] : 0
  const accent = level === 1 ? FAIL_COLOR : level === 3 ? NEW_COLOR : BASE_COLOR

  /* ---------------- code panel sync ---------------- */

  const view: CodeView = level === 1 ? 'without' : level === 2 ? 'main' : 'with'
  useEffect(() => {
    onCodeView?.(view)
  }, [view, onCodeView])
  useEffect(() => () => onCodeView?.('main'), [onCodeView])

  let idleCode: string | null
  if (levelDone) idleCode = null
  else if (level === 1)
    idleCode =
      turnIdx === 0
        ? pick === 'fixCha'
          ? 'l1-boil-cha'
          : 'l1-fix'
        : turnIdx === 1
          ? pick === 'orderPourFirst'
            ? 'l1-pour-coffee'
            : 'l1-brew-coffee'
          : 'l1-extras-cha'
  else if (level === 2)
    idleCode = !pick
      ? 'prepare'
      : turnIdx === 0
        ? pick === 'extrasOnly'
          ? 'abstract-brew'
          : 'coffee-brew'
        : turnIdx === 1
          ? pick === 'filterCha'
            ? 'cha-brew'
            : 'boil'
          : pick === 'ownPrepare'
            ? 'prepare'
            : 'cha-hook'
  else idleCode = panel === 'q1' ? 'build-extends' : panel === 'q2' ? 'build-override' : panel === 'ready' ? 'build-same' : 'w-order'
  const codeStep = step ? (step.codeStep ?? step.id) : idleCode
  useEffect(() => {
    onCodeStep(codeStep)
  }, [codeStep, onCodeStep])

  /* ---------------- actions ---------------- */

  const resetTurn = () => {
    player.reset()
    setPick(null)
    setHint(null)
  }

  const startLevel = (n: Level) => {
    resetTurn()
    setLevel(n)
    setTurnIdx(0)
    setResults([])
    setMistakes(0)
    if (n === 1) setPick(TUTORIAL_PICK)
    setBuilt(false)
    setPanel(n === 3 ? 'q1' : null)
    setLevelDone(false)
  }

  const restartGame = () => {
    resetProgress()
    startLevel(1)
  }

  const choose = (o: Opt) => {
    if (busy) return
    player.reset()
    setHint(null)
    setPick(o)
  }

  const answerQ1 = (a: 'base' | 'copyRecipe' | 'editPrepare') => {
    if (panel !== 'q1') return
    if (a === 'base') {
      setHint(null)
      setPanel('q2')
      return
    }
    shake.bump(`q1-${a}`)
    setMistakes((m) => m + 1)
    setHint({ key: `wrong-q1-${a}` })
  }

  const answerQ2 = (a: 'brewExtras' | 'allFour' | 'extrasOnly') => {
    if (panel !== 'q2') return
    if (a === 'brewExtras') {
      setHint(null)
      setPanel('ready')
      return
    }
    shake.bump(`q2-${a}`)
    setMistakes((m) => m + 1)
    setHint({ key: `wrong-q2-${a}` })
  }

  const openCorner = () => {
    player.reset()
    setBuilt(true)
    setPanel(null)
    setHint({ key: 'build-done' })
  }

  const finishLevel = () => {
    const stars = starsFor(mistakes)
    setLastStars(stars)
    completeLevel(level, stars)
    setLevelDone(true)
  }

  const isLastTurn = turnIdx + 1 >= TURNS[level].length
  const afterOutcome = () => {
    const wasOk = outcome === 'ok'
    setResults((r) => {
      const next = [...r]
      next[turnIdx] ??= wasOk ? 'ok' : 'fail' // the first attempt counts for the dots
      return next
    })
    if (wasOk) addCoins(pendingCoins)
    if (!wasOk && pick) shake.bump(`o-${pick}`)
    resetTurn()
    if (!wasOk) {
      setMistakes((m) => m + 1)
      return // the same turn again
    }
    if (isLastTurn) finishLevel()
    else setTurnIdx(turnIdx + 1)
  }

  // Starting a run clears any hint.
  const controls = {
    ...player,
    play: () => {
      setHint(null)
      player.play()
    },
    next: () => {
      setHint(null)
      player.next()
    },
  }

  /* ---------------- caption ---------------- */

  const optText = (o: Opt) => label(OPT_LABEL[o])
  const values: Record<string, string> = {
    choice: pick ? optText(pick) : '',
    ...(step?.cv ?? {}),
  }

  let captionKey: string
  if (step) captionKey = step.caption
  else if (hint) captionKey = hint.key
  else if (levelDone) captionKey = `level${level}-done`
  else if (panel === 'q1') captionKey = 'build-q1'
  else if (panel === 'q2') captionKey = 'build-q2'
  else if (panel === 'ready') captionKey = 'build-ready'
  else if (level === 3) captionKey = `idle3-${turnIdx + 1}`
  else if (level === 1 && turnIdx === 0 && results.length === 0 && pick === TUTORIAL_PICK) captionKey = 'tutorial'
  else captionKey = pick ? `picked${level}` : `idle${level}-${turnIdx + 1}`
  const caption = fill(captions[captionKey] ?? '', values)

  /* ---------------- pieces ---------------- */

  const turnOf = fill(v.turnOf, { n: num(turnIdx + 1), total: num(TURNS[level].length) })
  const finished = kind === 'end'
  const active = (n: NodeId) => step?.node === n
  const sayAt = (n: NodeId) => (step && step.node === n ? step.say : [])
  const conn = (n: 1 | 2, up = false) => step?.conns.find((c) => c.n === n && Boolean(c.up) === up)
  const pkt = (c: Conn | undefined): ReactNode => (c ? <Packet color={c.color}>{c.text}</Packet> : null)
  const who = label(WHO_LABEL[turn.who])
  const drinkName = label(DRINK_LABEL[drink])

  /** Speech bubbles popping up inside a node. */
  const bubbles = (n: NodeId) => (
    <AnimatePresence mode="popLayout" initial={false}>
      {sayAt(n).map((m, i) => (
        <motion.p
          key={`${player.index}-${i}`}
          initial={{ opacity: 0, y: 8, scale: 0.85 }}
          animate={m.tone === 'bad' ? { opacity: 1, y: 0, scale: 1, x: [0, -6, 6, -3, 3, 0] } : { opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, delay: i * 0.25 }}
          className={`mt-1.5 rounded-md border-2 px-1.5 py-0.5 text-[11px] leading-snug font-semibold break-words ${
            m.tone === 'bad' ? 'border-chili bg-chili/10 text-chili' : 'border-edge/40 bg-paper text-ink'
          }`}
        >
          {m.text}
        </motion.p>
      ))}
    </AnimatePresence>
  )

  /** A row marker: spinner while running, ✓ done, ✗ bad, – skipped, dashed while pending. */
  const rowDot = (running: boolean, m: RowMark | undefined, color: string) => {
    if (running) return <StatusDot status="active" color={color} />
    if (m === 'bad')
      return (
        <span className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-edge bg-chili text-[10px] font-bold text-cream">✗</span>
      )
    if (m === 'skip')
      return (
        <span className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-dashed border-edge/50 text-[10px] font-bold text-ink-soft">
          –
        </span>
      )
    return <StatusDot status={m === 'done' ? 'done' : 'pending'} />
  }

  /* The turn card: situation, dots, the learner's choice. */
  const choices =
    turn.choices &&
    (busy && pick ? (
      <p className="mt-3 rounded-md border-2 border-dashed border-edge/50 px-2 py-1 text-xs font-bold text-ink">
        <span className="label-caps text-ink-soft">{v.yourChoice}:</span> <span className="break-words">{optText(pick)}</span>
      </p>
    ) : (
      <>
        <p id="tm-pick-label" className="mt-3 mb-1.5 label-caps text-ink-soft">
          {turn.ask ? label(turn.ask) : ''}
        </p>
        <div role="radiogroup" aria-labelledby="tm-pick-label" className="grid grid-cols-1 gap-1.5">
          {turn.choices.map((o) => (
            <ChoiceButton
              key={o}
              selected={pick === o}
              color={accent}
              text={optText(o)}
              onClick={() => choose(o)}
              animate={shake.anim(`o-${o}`)}
              mono={level === 1 && turnIdx === 1}
              className="px-2 py-1.5 text-left [&>span:last-child]:whitespace-normal [&>span:last-child]:break-words"
            />
          ))}
        </div>
      </>
    ))

  const turnCard = (
    <div className="mb-3 rounded-xl border-2 border-edge bg-card p-3 shadow-hard-sm">
      <div className="mb-2 flex items-center gap-1.5">
        {TURNS[level].map((_, i) => {
          const r = results[i] ?? (i === turnIdx ? outcome : null)
          return (
            <span
              key={i}
              aria-hidden="true"
              className={`grid size-5 place-items-center rounded-full border-2 text-[10px] font-bold ${
                r === 'ok'
                  ? 'border-edge bg-bottle text-cream'
                  : r === 'fail'
                    ? 'border-edge bg-chili text-cream'
                    : i === turnIdx
                      ? 'border-edge bg-mustard text-on-accent'
                      : 'border-dashed border-edge/40'
              }`}
            >
              {r === 'ok' ? '✓' : r === 'fail' ? '✗' : ''}
            </span>
          )
        })}
        <span className="ml-auto label-caps text-ink-soft">{turnOf}</span>
      </div>
      <div className="rounded-lg border-2 border-edge bg-bottle px-3 py-2 text-cream shadow-hard-sm">
        <p className="label-caps text-cream/80">☕ {v.situationLabel}</p>
        <p className="mt-0.5 text-sm leading-snug font-semibold">{label(turn.situation)}</p>
      </div>
      {level < 3 ? choices : null}
    </div>
  )

  /* The client: Rana at the counter. */
  const clientNode = (
    <Node role={v.clientRole} title={v.counterTitle} active={active('client')} accent={kind === 'serve' && !willSucceed ? FAIL_COLOR : accent}>
      <p className="-mt-1 mb-2 text-[11px] leading-snug text-ink-soft">🧑‍🍳 {v.counterWho}</p>
      <motion.p
        key={`order-${level}-${turnIdx}`}
        initial={{ opacity: 0, x: -8 }}
        animate={kind === 'order' ? { opacity: 1, x: 0, scale: [1, 1.06, 1] } : { opacity: 1, x: 0 }}
        className="inline-block max-w-full rounded-lg border-2 border-edge bg-mustard px-2 py-0.5 text-xs font-bold break-words text-on-accent shadow-hard-sm"
      >
        <span aria-hidden="true">{WHO_ICON[turn.who]}</span> {fill(v.orderLine, { who, drink: drinkName, price: money(PRICE[drink]) })}
      </motion.p>
      {bubbles('client')}
    </Node>
  )

  /* The kettle and the cup, shared by level 1's recipes and HotDrink. */
  const cupLabel = (() => {
    const milk = snap.extras.includes('milk')
    if (snap.cup === 'empty') return v.cupEmpty
    if (snap.cup === 'water') return milk ? v.cupWaterMilk : v.cupWater
    if (snap.cup === 'tea') return milk ? v.cupDudhCha : v.cupRongCha
    if (snap.cup === 'coffee') return milk ? v.cupMilkCoffee : v.cupBlackCoffee
    return snap.extras.includes('lemon') ? v.cupLemon : v.cupRongCha
  })()
  const cupColor = (() => {
    const milk = snap.extras.includes('milk')
    if (snap.cup === 'water') return milk ? CUP_COLOR.waterMilk : CUP_COLOR.water
    if (snap.cup === 'tea') return milk ? CUP_COLOR.dudhCha : CUP_COLOR.tea
    if (snap.cup === 'coffee') return milk ? CUP_COLOR.milkCoffee : CUP_COLOR.coffee
    return CUP_COLOR.lemonTea
  })()
  const badCup = snap.fail !== null && (snap.cup !== 'empty' || snap.fail === 'lukewarm' || snap.fail === 'tap')
  const cupView = (
    <div className="mt-3 flex flex-wrap items-end gap-3 rounded-lg border-2 border-dashed border-edge/40 p-2">
      <div className="flex flex-col gap-1">
        <motion.span
          key={`t-${snap.temp}`}
          initial={snap.temp ? { scale: 1.3 } : false}
          animate={{ scale: 1 }}
          className={`rounded border-2 px-1.5 text-[11px] font-bold tabular-nums ${
            snap.temp !== null && snap.temp < 100 ? 'border-chili bg-chili/10 text-chili' : 'border-edge/50 text-ink'
          }`}
        >
          {snap.temp === null ? v.kettleIdle : fill(v.kettleTemp, { temp: num(snap.temp) })}
        </motion.span>
        {snap.water && (
          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded border-2 px-1.5 text-[11px] font-bold ${
              snap.water === 'tap' ? 'border-chili bg-chili/10 text-chili' : 'border-bottle text-bottle dark:border-jade dark:text-jade'
            }`}
          >
            {snap.water === 'tap' ? v.waterTap : v.waterFiltered}
          </motion.span>
        )}
      </div>
      <div className="flex items-end gap-1">
        <div
          aria-hidden="true"
          className="relative h-12 w-11 overflow-hidden rounded-t-sm rounded-b-2xl border-2 border-edge bg-paper"
        >
          <motion.div
            className="absolute inset-x-0 bottom-0"
            initial={false}
            animate={{ height: snap.cup === 'empty' ? '0%' : '78%', backgroundColor: cupColor }}
            transition={{ duration: 0.7 }}
          />
        </div>
        <span aria-hidden="true" className="mb-3 -ml-1 h-4 w-2 rounded-r-full border-2 border-l-0 border-edge" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="label-caps text-[10px] text-ink-soft">{v.cupLabel}</p>
        <p className={`text-xs font-bold break-words ${badCup ? 'text-chili' : 'text-ink'}`}>{cupLabel}</p>
        <div className="mt-0.5 flex flex-wrap gap-1">
          <AnimatePresence initial={false}>
            {snap.extras.map((e) => (
              <motion.span
                key={e}
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                className="rounded border border-edge/50 bg-paper px-1 text-[10px] font-bold text-ink"
              >
                {label(EXTRA_LABEL[e])}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )

  /* Level 1: two full recipes. */
  const l1Recipe: Recipe = drink === 'coffee' ? 'coffee' : 'cha'
  const recipeCard = (r: Recipe) => {
    const inUse = r === l1Recipe
    const order = inUse ? rowOrder(1, turnIdx, pick) : ROWS
    const temp = turnIdx === 0 && pick === 'fixCha' && r === 'coffee' ? 80 : 100
    const edited = (row: Row) =>
      (turnIdx === 0 && row === 'boil' && (r === 'cha' || pick === 'fixBoth')) ||
      (turnIdx === 1 && r === 'coffee' && (row === 'brew' || row === 'pour') && pick !== null) ||
      (turnIdx === 2 && r === 'cha' && row === 'extras' && pick === 'rongIf')
    const text = (row: Row) =>
      row === 'boil'
        ? fill(v.rowBoil, { temp: `${num(temp)}°C` })
        : row === 'brew'
          ? r === 'cha'
            ? v.rowSteep
            : v.rowStir
          : row === 'pour'
            ? v.rowPour
            : r === 'cha' && turnIdx === 2 && pick === 'rongIf'
              ? v.rowExtrasIf
              : v.rowExtras
    return (
      <div
        key={r}
        className={`min-w-0 rounded-lg border-2 p-1.5 transition-opacity ${inUse ? 'border-mustard bg-card' : 'border-edge/40 opacity-60'}`}
      >
        <div className="mb-1 flex flex-wrap items-center gap-1">
          <code lang="en" className="truncate font-mono text-[11px] font-bold text-ink">
            {r === 'cha' ? 'makeCha()' : 'makeCoffee()'}
          </code>
          {inUse && busy && <span className="rounded bg-mustard px-1 text-[9px] font-bold text-on-accent">{v.inUseTag}</span>}
        </div>
        <ul className="flex flex-col gap-1">
          {order.map((row) => {
            const running = inUse && kind === 'row' && step?.row === row
            const m = inUse ? snap.rows[row] : undefined
            const cold = row === 'boil' && temp < 100
            return (
              <motion.li key={row} layout className={`flex min-w-0 items-start gap-1 ${m === 'skip' ? 'opacity-50' : ''}`}>
                {rowDot(running, m, FAIL_COLOR)}
                <span className={`min-w-0 text-[11px] leading-tight break-words ${cold ? 'font-bold text-chili' : 'text-ink'} ${m === 'skip' ? 'line-through' : ''}`}>
                  {text(row)}
                  {edited(row) && <span className="ml-1 text-[9px] font-bold text-chili">✏️ {v.editedTag}</span>}
                </span>
              </motion.li>
            )
          })}
        </ul>
      </div>
    )
  }
  const recipesNode = (
    <Node role={v.noPatternRole} title={v.recipesTitle} active={active('recipes')} accent={accent} mono>
      <div className="-mt-1 grid grid-cols-2 gap-2">{(['cha', 'coffee'] as const).map((r) => recipeCard(r))}</div>
      <p className="mt-2 inline-block rounded border-2 border-chili bg-chili/10 px-1.5 text-[11px] font-bold text-chili">⚠ {v.copiesChip}</p>
      {cupView}
      {bubbles('recipes')}
    </Node>
  )

  /* Levels 2-3: the AbstractClass with its template method. */
  const filterInBase = (level === 2 && turnIdx === 1 && pick === 'filterBase') || (level === 2 && turnIdx === 2) || level === 3
  const baseNode = (
    <Node role={v.abstractRole} title="HotDrink" active={active('base')} accent={kind === 'hook' && step?.caption === 'hook-ignored' ? FAIL_COLOR : accent} mono>
      <div className="-mt-1.5 mb-2 flex flex-wrap items-center gap-1">
        <code lang="en" className="rounded border-2 border-edge bg-mustard px-1.5 font-mono text-xs font-bold text-on-accent">
          prepare()
        </code>
        <span className="rounded border border-edge/50 px-1 text-[10px] font-bold text-ink-soft">{v.templateTag}</span>
        <span className="rounded border border-edge/50 px-1 text-[10px] font-bold text-ink-soft">🔒 {v.finalTag}</span>
      </div>
      <ol className="flex flex-col gap-1">
        {ROWS.map((row, i) => {
          const running = (kind === 'row' || kind === 'skip') && step?.row === row
          const hookHere = row === 'extras' && kind === 'hook'
          const m = snap.rows[row]
          const shared = row === 'boil' || row === 'pour'
          return (
            <li
              key={row}
              className={`flex min-w-0 items-start gap-1.5 rounded-md border-2 px-1.5 py-0.5 transition-colors ${
                running || hookHere ? 'border-mustard bg-mustard/10' : 'border-transparent'
              } ${m === 'skip' ? 'opacity-50' : ''}`}
            >
              {rowDot(running || hookHere, m, BASE_COLOR)}
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-1.5">
                  <code lang="en" className={`font-mono text-[11px] font-bold text-ink ${m === 'skip' ? 'line-through' : ''}`}>
                    {num(i + 1)}. {METHOD[row]}
                  </code>
                  <span className={`text-[10px] ${shared ? 'text-bottle dark:text-jade' : 'text-ink-soft'}`}>
                    {shared ? v.sharedTag : v.subclassTag}
                  </span>
                  {row === 'boil' && filterInBase && (
                    <span className="rounded border border-bottle px-1 text-[10px] font-bold text-bottle dark:border-jade dark:text-jade">
                      {v.filterChip}
                    </span>
                  )}
                </p>
                {row === 'extras' && (
                  <p lang="en" className="font-mono text-[10px] text-ink-soft">
                    ↳ {v.hookNote}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {cupView}
      {bubbles('base')}
    </Node>
  )

  /* The drinks: ConcreteClasses. */
  const classList: Cls[] = level === 3 ? ['Cha', 'Coffee', 'LemonCha'] : ['Cha', 'Coffee']
  interface ClassLine {
    method: string
    text: string
    bad?: boolean
    chip?: string
  }
  const classLines = (c: Cls): ClassLine[] => {
    if (c === 'Cha') {
      const lines: ClassLine[] = [
        { method: 'brew()', text: v.chaBrew, chip: level === 2 && turnIdx === 1 && pick === 'filterCha' ? v.filterHereChip : undefined },
        { method: 'addExtras()', text: v.milkSugar },
        { method: 'wantsExtras()', text: v.chaHook },
      ]
      if (level === 2 && turnIdx === 2 && pick === 'ownPrepare') lines.push({ method: 'prepare()', text: v.ownPrepareChip, bad: true })
      return lines
    }
    if (c === 'Coffee') {
      const missing = level === 2 && turnIdx === 0 && pick === 'extrasOnly'
      return [
        { method: 'brew()', text: missing ? v.notWritten : v.coffeeBrew, bad: missing },
        { method: 'addExtras()', text: v.milkSugar },
      ]
    }
    return [
      { method: 'brew()', text: v.lemonBrew },
      { method: 'addExtras()', text: v.lemonSugar },
    ]
  }
  const classNode = (c: Cls) => {
    const isNew = c === 'LemonCha'
    const off = isNew && !built
    const current = c === cls && !off
    return (
      <motion.div
        key={c}
        layout
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`min-w-0 ${isNew ? 'col-span-2 sm:col-span-1' : ''}`}
      >
        <Node
          role={isNew && built ? `${v.concreteRole} · ${v.newTag}` : v.concreteRole}
          title={c}
          active={active(c)}
          accent={step?.node === c && step.say.some((x) => x.tone === 'bad') ? FAIL_COLOR : isNew ? NEW_COLOR : accent}
          mono
          className={`h-full !p-2.5 [&>div:first-child>span:last-child]:text-xs ${off ? 'opacity-60' : ''} ${current ? '!border-mustard' : ''}`}
        >
          <div className="-mt-1.5">
            {current && (
              <span className="mb-1 inline-block rounded border-2 border-edge bg-mustard px-1.5 text-[10px] font-bold text-on-accent">
                ● {v.currentTag}
              </span>
            )}
            {off ? (
              <p className="inline-block rounded border-2 border-dashed border-edge/50 px-1.5 text-[10px] font-bold text-ink-soft">⊘ {v.notBuilt}</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {classLines(c).map((l) => (
                  <li key={`${l.method}-${l.text}`} className="min-w-0 leading-tight">
                    <code lang="en" className={`block font-mono text-[11px] font-bold ${l.bad ? 'text-chili' : 'text-ink'}`}>
                      {l.method}
                    </code>
                    <span className={`block text-[11px] break-words ${l.bad ? 'font-bold text-chili' : 'text-ink-soft'}`}>{l.text}</span>
                    {l.chip && (
                      <span className="mt-0.5 inline-block rounded border border-chili bg-chili/10 px-1 text-[10px] font-bold text-chili">{l.chip}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {bubbles(c)}
        </Node>
      </motion.div>
    )
  }
  const classesGrid = (
    <div>
      <p className="mb-1.5 label-caps text-ink-soft">{v.classesLabel}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{classList.map((c) => classNode(c))}</div>
    </div>
  )

  const fail = lastSnap?.fail
  const resultBanner = (
    <AnimatePresence>
      {finished && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className={`mt-3 flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-sm font-bold ${
            willSucceed ? 'border-bottle text-bottle dark:border-jade dark:text-jade' : 'border-chili text-chili'
          }`}
        >
          <motion.span
            aria-hidden="true"
            className="text-2xl"
            animate={willSucceed ? { scale: [1, 1.25, 1] } : { rotate: [0, -12, 12, -8, 0] }}
            transition={{ duration: 0.6 }}
          >
            {willSucceed ? '☕' : fail === 'sweet' ? '🍬' : fail === 'tap' ? '🚱' : '😖'}
          </motion.span>
          {willSucceed
            ? fill(v.resultOk, { coins: money(PRICE[drink]), who })
            : fail === 'lukewarm'
              ? v.resultLukewarm
              : fail === 'plain'
                ? v.resultPlain
                : fail === 'sweet'
                  ? v.resultSweet
                  : v.resultTap}
        </motion.div>
      )}
    </AnimatePresence>
  )

  /* L3 builder. */
  const builder = (
    <div className="mb-3 flex flex-col gap-3 rounded-lg border-2 border-dashed p-3" style={{ borderColor: NEW_COLOR }}>
      <p className="font-display font-bold text-ink">🍋 {v.builderTitle}</p>
      <div>
        <p className="label-caps text-ink-soft">{v.builderStep1}</p>
        <p className="mb-2 text-sm text-ink">{v.q1}</p>
        <div role="radiogroup" aria-label={v.builderStep1} className="grid grid-cols-1 gap-2">
          {(
            [
              ['copyRecipe', v.q1Copy],
              ['base', v.q1Base],
              ['editPrepare', v.q1EditPrepare],
            ] as const
          ).map(([a, text]) => (
            <ChoiceButton
              key={a}
              selected={panel !== 'q1' && a === 'base'}
              color={NEW_COLOR}
              text={text}
              onClick={() => answerQ1(a)}
              animate={shake.anim(`q1-${a}`)}
              className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel !== 'q1' && a !== 'base' ? 'opacity-40' : ''}`}
            />
          ))}
        </div>
        {panel !== 'q1' && <NewCodeChip>+ class LemonCha extends HotDrink</NewCodeChip>}
      </div>

      {panel !== 'q1' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="label-caps text-ink-soft">{v.builderStep2}</p>
          <p className="mb-2 text-sm text-ink">{v.q2}</p>
          <div role="radiogroup" aria-label={v.builderStep2} className="grid grid-cols-1 gap-2">
            {(
              [
                ['allFour', v.q2AllFour],
                ['extrasOnly', v.q2ExtrasOnly],
                ['brewExtras', v.q2BrewExtras],
              ] as const
            ).map(([a, text]) => (
              <ChoiceButton
                key={a}
                selected={panel === 'ready' && a === 'brewExtras'}
                color={NEW_COLOR}
                text={text}
                onClick={() => answerQ2(a)}
                animate={shake.anim(`q2-${a}`)}
                className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel === 'ready' && a !== 'brewExtras' ? 'opacity-40' : ''}`}
              />
            ))}
          </div>
          {panel === 'ready' && <NewCodeChip>+ brew() · addExtras()</NewCodeChip>}
        </motion.div>
      )}

      {panel === 'ready' && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-2 border-edge bg-mustard px-2 py-0.5 text-xs font-bold text-on-accent">+ {v.editsLine}</span>
            <span className="rounded-lg border-2 border-bottle bg-bottle/10 px-2 py-0.5 text-xs font-bold text-bottle dark:border-jade dark:text-jade">
              ✓ {v.oldCodeLine}
            </span>
          </div>
          <div className="flex justify-end">
            <Button variant="primary" onClick={openCorner} data-game="open-branch">
              🍋 {v.serveIt}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  )

  // Connector labels follow the call in flight.
  const c2 = conn(2) ?? conn(2, true)
  const label2 = c2?.text === 'wantsExtras()' ? 'this.wantsExtras()' : c2?.text === 'addExtras()' ? 'this.addExtras()' : 'this.brew()'
  return (
    <div className="flex flex-col gap-4">
      <GameHud
        level={level}
        progress={progress}
        pendingCoins={pendingCoins}
        gainKey={`${level}-${turnIdx}`}
        onPickLevel={startLevel}
        titles={{ 1: v.level1Title, 2: v.level2Title, 3: v.level3Title }}
        labels={v}
        lang={lang}
      />

      <Stage>
        <MissionBanner
          icon={LEVEL_ICON[level]}
          levelText={fill(v.levelLabel, { n: num(level) })}
          title={label(`level${level}Title` as LabelKey)}
          goal={label(`level${level}Goal` as LabelKey)}
        />

        <AnimatePresence mode="wait" initial={false}>
          {levelDone ? (
            <LevelCompleteCard
              key={`done-${level}`}
              title={fill(v.levelDone, { n: num(level) })}
              stars={lastStars}
              primary={level < 3 ? { label: `${v.nextLevel} →`, onClick: () => startLevel((level + 1) as Level) } : { label: v.playAgain, onClick: restartGame }}
              secondary={{ label: v.replayLevel, onClick: () => startLevel(level) }}
            >
              {level === 1 && (
                <>
                  <p className="prose-text text-sm text-ink">{v.l1Teaser}</p>
                  <code lang="en" className="w-full max-w-xs truncate rounded-md border-2 border-dashed border-chili px-2 py-1 font-mono text-xs text-chili">
                    {'+ function makeLemonCha() { ??? }'}
                  </code>
                </>
              )}
              {level === 2 && <p className="prose-text text-sm text-ink">{v.l2Summary}</p>}
              {level === 3 && (
                <Recap
                  title={v.recapTitle}
                  items={[
                    { icon: '📝', text: v.recap1 },
                    { icon: '📋', text: v.recap2 },
                    { icon: '🍋', text: v.recap3 },
                  ]}
                />
              )}
            </LevelCompleteCard>
          ) : (
            <motion.div key={`play-${level}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {turnCard}
              {level === 3 && panel && builder}
              {clientNode}
              <Connector
                label={level === 1 ? l1Call(drink) : 'drink.prepare()'}
                down={Boolean(conn(1))}
                up={Boolean(conn(1, true))}
                downPacket={pkt(conn(1))}
                upPacket={pkt(conn(1, true))}
                runKey={player.index}
              />
              {level === 1 ? (
                recipesNode
              ) : (
                <>
                  {baseNode}
                  <Connector
                    label={label2}
                    down={Boolean(conn(2))}
                    up={Boolean(conn(2, true))}
                    downPacket={pkt(conn(2))}
                    upPacket={pkt(conn(2, true))}
                    runKey={player.index}
                  />
                  {classesGrid}
                </>
              )}
              {resultBanner}
            </motion.div>
          )}
        </AnimatePresence>
      </Stage>

      <Caption label={v.whatsHappening} text={caption} stepKey={`${captionKey}-${lang}-${turnIdx}-${player.index}`} />

      {outcome && !levelDone && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
          <Button variant="primary" onClick={afterOutcome} data-game="after-outcome">
            {outcome === 'fail' ? `↻ ${v.tryAgain}` : isLastTurn ? `🏁 ${v.finishLevel}` : `${v.nextTurn} →`}
          </Button>
        </motion.div>
      )}

      {!levelDone && <StepControls player={controls} playLabel={`▶ ${v.playButton}`} disabled={!ready || outcome !== null || panel !== null} />}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
        <p>* {v.note}</p>
        <Button variant="ghost" onClick={restartGame} className="px-2 py-0.5 text-xs">
          ↺ {v.restart}
        </Button>
      </div>
    </div>
  )
}
