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
import type { VisitorContent } from './content.en'

/*
 * "Eid shopping at Shapla Superstore": a 3-level game.
 *   Level 1  no pattern: Food, Clothing and Electronics each carry vat() (and later discount()). Each turn a
 *            new rule arrives and the learner writes it by hand; a flat rate, a forgotten class or a rule in a
 *            type-blind place gives a wrong receipt or crashes the till (`without`)
 *   Level 2  Visitor: Cart.checkout(v) → item.accept(v) → v.visitFood(this)…; the learner picks what the
 *            cart calls, what Electronics.accept() calls back and where a new VAT rule goes (`main`)
 *   Level 3  the learner builds EidDiscountVisitor (2 questions): 1 new class, 0 lines of old code (`with`)
 * Every turn is a step timeline whose steps carry a snapshot of the receipt, so the code panel and every
 * node stay in sync.
 */

type Labels = VisitorContent['visual']
type LabelKey = keyof Labels

/* ------------------------------------------------------------------ */
/* The shop (made-up prices and rates)                                 */
/* ------------------------------------------------------------------ */

type Kind = 'food' | 'clothing' | 'electronics'
type Who = 'nusrat' | 'rahim' | 'mitu'
type Op = 'vat' | 'disc'

interface Item {
  kind: Kind
  name: LabelKey
  icon: string
  price: number
}

const KINDS: Kind[] = ['food', 'clothing', 'electronics']
const CLS: Record<Kind, string> = { food: 'Food', clothing: 'Clothing', electronics: 'Electronics' }
const VISIT: Record<Kind, string> = { food: 'visitFood', clothing: 'visitClothing', electronics: 'visitElectronics' }
const PARAM: Record<Kind, string> = { food: 'f', clothing: 'c', electronics: 'e' }
const VAT_RATE: Record<Kind, number> = { food: 5, clothing: 10, electronics: 15 }
const OFF_RATE: Record<Kind, number> = { food: 0, clothing: 10, electronics: 5 }
const FLAT_RATE = 10
const RULE_LIMIT = 500

const CARTS: Record<Who, Item[]> = {
  nusrat: [
    { kind: 'food', name: 'itemRice', icon: '🍚', price: 600 },
    { kind: 'clothing', name: 'itemPanjabi', icon: '👘', price: 2000 },
    { kind: 'electronics', name: 'itemCooker', icon: '🍲', price: 3000 },
  ],
  rahim: [
    { kind: 'clothing', name: 'itemSaree', icon: '🥻', price: 4000 },
    { kind: 'electronics', name: 'itemFan', icon: '🌀', price: 4000 },
    { kind: 'food', name: 'itemDates', icon: '🌴', price: 800 },
  ],
  mitu: [
    { kind: 'food', name: 'itemSemai', icon: '🍜', price: 200 },
    { kind: 'clothing', name: 'itemThreePiece', icon: '👗', price: 3000 },
    { kind: 'electronics', name: 'itemCharger', icon: '🔌', price: 400 },
  ],
}
const WHO_LABEL: Record<Who, LabelKey> = { nusrat: 'whoNusrat', rahim: 'whoRahim', mitu: 'whoMitu' }
const WHO_ICON: Record<Who, string> = { nusrat: '🧕', rahim: '🧔', mitu: '👩' }

const pct = (price: number, rate: number) => (price * rate) / 100
/** The correct VAT, with the ৳500 food rule. */
const rightVat = (it: Item) => (it.kind === 'food' && it.price < RULE_LIMIT ? 0 : pct(it.price, VAT_RATE[it.kind]))
const subtotal = (items: Item[]) => items.reduce((s, it) => s + it.price, 0)

type L1Opt = 'vatEach' | 'vatFlat' | 'discAll' | 'discTwo' | 'ruleFood' | 'ruleCheckout'
type L2Opt = 'accept' | 'visitDirect' | 'visitElec' | 'visitCloth' | 'ruleVisitor' | 'ruleElement'
type Opt = L1Opt | L2Opt
const OPT_LABEL: Record<Opt, LabelKey> = {
  vatEach: 'optVatEach',
  vatFlat: 'optVatFlat',
  discAll: 'optDiscAll',
  discTwo: 'optDiscTwo',
  ruleFood: 'optRuleFood',
  ruleCheckout: 'optRuleCheckout',
  accept: 'optAccept',
  visitDirect: 'optVisitDirect',
  visitElec: 'optVisitElec',
  visitCloth: 'optVisitCloth',
  ruleVisitor: 'optRuleVisitor',
  ruleElement: 'optRuleElement',
}

type Fail = 'flat' | 'crash' | 'skip' | 'direct' | 'cloth' | 'ignored'
const FAIL_OF: Partial<Record<Opt, Fail>> = {
  vatFlat: 'flat',
  discTwo: 'crash',
  ruleCheckout: 'skip',
  visitDirect: 'direct',
  visitCloth: 'cloth',
  ruleElement: 'ignored',
}
const REACT: Record<Fail, LabelKey> = {
  flat: 'reactFlat',
  crash: 'reactCrash',
  skip: 'reactSkip',
  direct: 'reactDirect',
  cloth: 'reactCloth',
  ignored: 'reactIgnored',
}
const RESULT: Record<Fail, LabelKey> = {
  flat: 'resultFlat',
  crash: 'resultCrash',
  skip: 'resultSkip',
  direct: 'resultDirect',
  cloth: 'resultCloth',
  ignored: 'resultIgnored',
}

interface Turn {
  situation: LabelKey
  ask?: LabelKey
  choices?: Opt[]
  who: Who
}

const TURNS: Record<Level, Turn[]> = {
  1: [
    { situation: 'sit1-1', ask: 'ask1-1', choices: ['vatEach', 'vatFlat'], who: 'nusrat' },
    { situation: 'sit1-2', ask: 'ask1-2', choices: ['discTwo', 'discAll'], who: 'rahim' },
    { situation: 'sit1-3', ask: 'ask1-3', choices: ['ruleCheckout', 'ruleFood'], who: 'mitu' },
  ],
  2: [
    { situation: 'sit2-1', ask: 'ask2-1', choices: ['visitDirect', 'accept'], who: 'nusrat' },
    { situation: 'sit2-2', ask: 'ask2-2', choices: ['visitElec', 'visitCloth'], who: 'rahim' },
    { situation: 'sit2-3', ask: 'ask2-3', choices: ['ruleElement', 'ruleVisitor'], who: 'mitu' },
  ],
  3: [
    { situation: 'sit3-1', who: 'nusrat' },
    { situation: 'sit3-2', who: 'rahim' },
    { situation: 'sit3-3', who: 'mitu' },
  ],
}
/** Level 1, turn 1 is a guided tutorial: the right choice is pre-selected. */
const TUTORIAL_PICK: Opt = 'vatEach'
const LEVEL_ICON: Record<Level, string> = { 1: '🧮', 2: '🧾', 3: '🎁' }
/** Level 1 turn 2 and all of level 3 run the discount; everything else runs VAT. */
const opOf = (level: Level, turnIdx: number): Op => (level === 3 || (level === 1 && turnIdx === 1) ? 'disc' : 'vat')

const FAIL_COLOR = '#B91C1C'
const BASE_COLOR = '#0E7490'
const NEW_COLOR = '#C2410C'
const OK_COLOR = '#0b6b4f'
const ORDER_COLOR = '#7C3AED'
const VISITOR_COLOR = '#A16207'

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

type StepKind = 'order' | 'loop' | 'call' | 'add' | 'crash' | 'accept' | 'visit' | 'total' | 'end'
type NodeId = 'client' | 'cart' | 'visitor' | 'item0' | 'item1' | 'item2'

interface Conn {
  n: 1 | 2 | 3
  up?: boolean
  text: string
  color: string
}
interface Say {
  text: string
  tone: 'in' | 'bad'
}
interface Line {
  amount: number
  bad: boolean
  note?: 'skip' | 'crash'
}
interface Snap {
  lines: (Line | null)[]
  total: number
  fail: Fail | null
  done: boolean
}
interface GameStep extends PlayerStep {
  kind: StepKind
  caption: string
  cv: Record<string, string>
  node: NodeId
  item: number | null
  /** The visit method that runs (level 2-3). */
  method: Kind | null
  bad: boolean
  conns: Conn[]
  say: Say[]
  snap: Snap
}

const DURATION: Record<StepKind, number> = {
  order: 1700,
  loop: 1700,
  call: 2000,
  add: 1400,
  crash: 2300,
  accept: 2000,
  visit: 2000,
  total: 2300,
  end: 1800,
}

const initSnap = (): Snap => ({ lines: [null, null, null], total: 0, fail: null, done: false })
const itemNode = (i: number) => `item${i}` as NodeId

function buildSteps(level: Level, turnIdx: number, pick: Opt | null, v: Labels, lang: Lang): GameStep[] {
  if (level < 3 && !pick) return []
  const turn = TURNS[level][turnIdx]
  const items = CARTS[turn.who]
  const op = opOf(level, turnIdx)
  const l3 = level === 3
  const sub = subtotal(items)
  const out: GameStep[] = []
  let s = initSnap()
  const money = (n: number) => formatTaka(n, lang)
  const rate = (n: number) => `${formatNumber(n, lang)}%`
  const signed = (n: number) => (op === 'vat' ? `+${money(n)}` : `−${money(n)}`)
  const failOfPick = (pick && FAIL_OF[pick]) ?? null

  const add = (
    kind: StepKind,
    node: NodeId,
    codeStep: string,
    opts: {
      caption?: string
      item?: number
      method?: Kind
      bad?: boolean
      conns?: Conn[]
      say?: Say[]
      cv?: Record<string, string>
      change?: (x: Snap) => Snap
    } = {},
  ) => {
    if (opts.change) s = opts.change(s)
    const pay = op === 'vat' ? sub + s.total : sub - s.total
    out.push({
      id: `${kind}-${out.length}`,
      codeStep,
      duration: DURATION[kind],
      kind,
      caption: opts.caption ?? kind,
      cv: {
        who: v[WHO_LABEL[turn.who]],
        total: money(s.total),
        pay: money(pay),
        coins: money(pay),
        ...opts.cv,
      },
      node,
      item: opts.item ?? null,
      method: opts.method ?? null,
      bad: opts.bad ?? false,
      conns: opts.conns ?? [],
      say: opts.say ?? [],
      snap: s,
    })
  }
  const setLine = (i: number, line: Line) => (x: Snap): Snap => {
    const lines = [...x.lines]
    lines[i] = line
    return { ...x, lines, total: x.total + line.amount, fail: line.bad ? failOfPick : x.fail }
  }
  const itemCv = (it: Item, amount: number, applied: number, right: number, called: Kind = it.kind) => ({
    item: v[it.name],
    cls: CLS[it.kind],
    price: money(it.price),
    amount: money(amount),
    rate: rate(applied),
    right: money(right),
    method: VISIT[called],
  })

  if (level === 1) {
    /* ---------------- level 1: every item class carries its own vat() / discount() ---------------- */
    const method = op === 'vat' ? 'vat()' : 'discount()'
    add('order', 'client', `l1-order-${op}`, { caption: `l1-order-${op}` })
    let crashed = false
    for (const [i, it] of items.entries()) {
      const node = itemNode(i)
      const right = op === 'vat' ? rightVat(it) : pct(it.price, OFF_RATE[it.kind])
      let amount = right
      let applied = op === 'vat' ? VAT_RATE[it.kind] : OFF_RATE[it.kind]
      let caption = op === 'vat' ? 'l1-call-vat' : it.kind === 'food' ? 'l1-call-disc-food' : 'l1-call-disc'
      let code = `l1-${op}-${it.kind}`
      let note: Line['note']
      const callConn: Conn = { n: 1, text: method, color: ORDER_COLOR }

      if (op === 'disc' && pick === 'discTwo' && it.kind === 'food') {
        add('crash', node, code, {
          caption: 'l1-crash',
          item: i,
          bad: true,
          conns: [{ ...callConn, color: FAIL_COLOR }],
          say: [{ text: v.crashBubble, tone: 'bad' }],
          cv: itemCv(it, 0, 0, right),
          change: (x) => {
            const lines = [...x.lines]
            lines[i] = { amount: 0, bad: true, note: 'crash' }
            return { ...x, lines, fail: 'crash' }
          },
        })
        crashed = true
        break
      }
      if (op === 'vat' && pick === 'vatFlat') {
        applied = FLAT_RATE
        amount = pct(it.price, FLAT_RATE)
        caption = amount === right ? 'l1-call-flat-ok' : 'l1-call-flat-bad'
      } else if (op === 'vat' && it.price < RULE_LIMIT && pick === 'ruleCheckout') {
        amount = 0
        applied = 0
        note = 'skip'
        caption = right === 0 ? 'l1-call-skip-ok' : 'l1-call-skip-bad'
        code = 'l1-sum-vat'
      } else if (op === 'vat' && it.kind === 'food' && it.price < RULE_LIMIT) {
        applied = 0
        caption = 'l1-call-rule'
      }
      const bad = amount !== right
      add('call', node, code, {
        caption,
        item: i,
        bad,
        conns: [callConn],
        say: [{ text: note === 'skip' ? `✗ ${method} · ${v.receiptSkipped}` : `${method} → ${signed(amount)}`, tone: bad ? 'bad' : 'in' }],
        cv: itemCv(it, amount, applied, right),
      })
      add('add', 'client', `l1-sum-${op}`, {
        caption: 'l1-add',
        item: i,
        bad,
        conns: [{ n: 1, up: true, text: signed(amount), color: bad ? FAIL_COLOR : OK_COLOR }],
        cv: itemCv(it, amount, applied, right),
        change: setLine(i, { amount, bad, note }),
      })
    }
    const fail = s.fail
    add('total', 'client', crashed ? `l1-sum-${op}` : `l1-total-${op}`, {
      caption: fail ? `react-${fail}` : `total-${op}`,
      bad: Boolean(fail),
      say: [{ text: fail ? v[REACT[fail]] : op === 'vat' ? v.happyVat : v.happyDisc, tone: fail ? 'bad' : 'in' }],
      change: (x) => ({ ...x, done: true }),
    })
    add('end', 'client', crashed ? `l1-sum-${op}` : `l1-total-${op}`, {
      caption: fail ? `l1-fail-${pick}` : `l1-ok-${turnIdx + 1}`,
      bad: Boolean(fail),
    })
    return out
  }

  /* ---------------- levels 2-3: cart.checkout(v) → item.accept(v) → v.visitX(this) ---------------- */
  const vName = l3 ? 'eid' : 'vat'
  const vPacket: Conn = { n: 2, text: `${l3 ? '🎁' : '🧾'} ${vName}`, color: l3 ? NEW_COLOR : VISITOR_COLOR }
  const direct = level === 2 && turnIdx === 0 && pick === 'visitDirect'
  const ruleIn = level === 2 && turnIdx === 2 && pick === 'ruleVisitor'

  add('order', 'client', l3 ? 'w-order' : 'order', {
    caption: l3 ? 'w-order' : 'order',
    conns: [{ ...vPacket, n: 1 }],
  })
  add('loop', 'cart', l3 ? 'w-loop' : 'loop', { caption: direct ? 'loop-direct' : 'loop', bad: direct })

  for (const [i, it] of items.entries()) {
    const node = itemNode(i)
    let called: Kind = it.kind
    if (direct) called = 'food'
    if (level === 2 && turnIdx === 1 && pick === 'visitCloth' && it.kind === 'electronics') called = 'clothing'

    let applied: number
    let amount: number
    let right: number
    if (l3) {
      applied = OFF_RATE[it.kind]
      amount = pct(it.price, applied)
      right = amount
    } else {
      const ruleHits = called === 'food' && ruleIn && it.price < RULE_LIMIT
      applied = ruleHits ? 0 : VAT_RATE[called]
      amount = pct(it.price, applied)
      right = rightVat(it)
    }
    const bad = amount !== right
    const cv = itemCv(it, amount, applied, right, called)

    // 1. The visitor reaches the item, and the item calls back the visit method for its type.
    if (direct) {
      add('accept', node, 'loop', { caption: 'accept-skipped', item: i, bad: true, say: [{ text: v.acceptSkipped, tone: 'bad' }], cv })
    } else {
      const wrong = called !== it.kind
      add('accept', node, l3 ? `w-accept-${it.kind}` : `accept-${it.kind}`, {
        caption: wrong ? 'accept-wrong' : 'accept',
        item: i,
        method: called,
        bad: wrong,
        conns: [vPacket],
        say: [{ text: `v.${VISIT[called]}(this)`, tone: wrong ? 'bad' : 'in' }],
        cv,
      })
    }

    // 2. The visit method works out the amount and adds it to the visitor's total.
    let caption: string
    if (l3) caption = it.kind === 'food' ? 'w-visit-none' : 'w-visit'
    else if (bad) caption = level === 2 && turnIdx === 2 ? 'visit-ignored' : 'visit-bad'
    else caption = ruleIn && it.kind === 'food' && it.price < RULE_LIMIT ? 'visit-rule' : 'visit'
    add('visit', 'visitor', l3 ? `w-visit-${it.kind}` : `visit-${called}`, {
      caption,
      item: i,
      method: called,
      bad,
      conns: [{ n: 3, text: `${it.icon} ${money(it.price)}`, color: bad ? FAIL_COLOR : BASE_COLOR }],
      say: [{ text: `${VISIT[called]}() → ${signed(amount)}`, tone: bad ? 'bad' : 'in' }],
      cv,
      change: setLine(i, { amount, bad }),
    })
  }

  const fail = s.fail
  const totalText = money(s.total)
  const upColor = fail ? FAIL_COLOR : OK_COLOR
  add('total', 'client', l3 ? 'w-total' : 'total', {
    caption: fail ? `react-${fail}` : l3 ? 'total-disc' : 'total',
    bad: Boolean(fail),
    conns: ([1, 2, 3] as const).map((n) => ({ n, up: true, text: totalText, color: upColor })),
    say: [{ text: fail ? v[REACT[fail]] : l3 ? v.happyDisc : v.happyVat, tone: fail ? 'bad' : 'in' }],
    change: (x) => ({ ...x, done: true }),
  })
  add('end', 'client', l3 ? 'w-total' : 'total', {
    caption: fail ? `l2-fail-${pick}` : l3 ? `l3-done-${turnIdx + 1}` : `l2-ok-${turnIdx + 1}`,
    bad: Boolean(fail),
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Visual                                                              */
/* ------------------------------------------------------------------ */

export default function VisitorVisual({ content, lang, onCodeStep, onCodeView }: VisualProps<VisitorContent>) {
  const v = content.visual
  const captions: Record<string, string> = content.steps
  const label = (key: LabelKey) => v[key]
  const money = (n: number) => formatTaka(n, lang)
  const num = (n: number) => formatNumber(n, lang)
  const rate = (n: number) => `${num(n)}%`

  const { progress, addCoins, completeLevel, reset: resetProgress } = useGameProgress('dpp-visitor-game')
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
  const items = CARTS[turn.who]
  const op = opOf(level, turnIdx)
  const sub = subtotal(items)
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
  const payOf = (total: number) => (op === 'vat' ? sub + total : sub - total)
  const pendingCoins = outcome === 'ok' && lastSnap ? payOf(lastSnap.total) : 0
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
    idleCode = !pick
      ? `l1-order-${op}`
      : turnIdx === 0
        ? pick === 'vatFlat'
          ? 'l1-sum-vat'
          : 'l1-vat-food'
        : turnIdx === 1
          ? pick === 'discTwo'
            ? 'l1-disc-clothing'
            : 'l1-disc-food'
          : pick === 'ruleCheckout'
            ? 'l1-sum-vat'
            : 'l1-vat-food'
  else if (level === 2)
    idleCode = !pick
      ? 'loop'
      : turnIdx === 0
        ? 'loop'
        : turnIdx === 1
          ? 'accept-electronics'
          : pick === 'ruleElement'
            ? 'accept-food'
            : 'visit-food'
  else
    idleCode = panel === 'q1' ? 'build-implements' : panel === 'q2' ? 'build-visits' : panel === 'ready' ? 'build-same' : 'w-order'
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

  const answerQ1 = (a: 'visitor' | 'methods' | 'ifVat') => {
    if (panel !== 'q1') return
    if (a === 'visitor') {
      setHint(null)
      setPanel('q2')
      return
    }
    shake.bump(`q1-${a}`)
    setMistakes((m) => m + 1)
    setHint({ key: `wrong-q1-${a}` })
  }

  const answerQ2 = (a: 'none' | 'accept' | 'cart') => {
    if (panel !== 'q2') return
    if (a === 'none') {
      setHint(null)
      setPanel('ready')
      return
    }
    shake.bump(`q2-${a}`)
    setMistakes((m) => m + 1)
    setHint({ key: `wrong-q2-${a}` })
  }

  const openSale = () => {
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
  const conn = (n: 1 | 2 | 3, up = false) => step?.conns.find((c) => c.n === n && Boolean(c.up) === up)
  const pkt = (c: Conn | undefined): ReactNode => (c ? <Packet color={c.color}>{c.text}</Packet> : null)
  const who = label(WHO_LABEL[turn.who])
  const badAt = (n: NodeId) => step?.node === n && step.bad
  const direct = level === 2 && turnIdx === 0 && pick === 'visitDirect'
  const signed = (n: number) => (op === 'vat' ? `+${money(n)}` : `−${money(n)}`)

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
          lang={m.text.startsWith('v.') || m.text.includes('()') ? 'en' : undefined}
          className={`mt-1.5 rounded-md border-2 px-1.5 py-0.5 text-[11px] leading-snug font-semibold break-words ${
            m.tone === 'bad' ? 'border-chili bg-chili/10 text-chili' : 'border-edge/40 bg-paper text-ink'
          }`}
        >
          {m.text}
        </motion.p>
      ))}
    </AnimatePresence>
  )

  /** A row marker: spinner while running, ✓ done, ✗ bad, dashed while pending. */
  const rowDot = (running: boolean, done: boolean, bad: boolean, color: string) => {
    if (running) return <StatusDot status="active" color={color} />
    if (done && bad)
      return (
        <span className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-edge bg-chili text-[10px] font-bold text-cream">✗</span>
      )
    return <StatusDot status={done ? 'done' : 'pending'} />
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
        <p id="vis-pick-label" className="mt-3 mb-1.5 label-caps text-ink-soft">
          {turn.ask ? label(turn.ask) : ''}
        </p>
        <div role="radiogroup" aria-labelledby="vis-pick-label" className="grid grid-cols-1 gap-1.5">
          {turn.choices.map((o) => (
            <ChoiceButton
              key={o}
              selected={pick === o}
              color={accent}
              text={optText(o)}
              onClick={() => choose(o)}
              animate={shake.anim(`o-${o}`)}
              mono={level === 2 && turnIdx === 1}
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
        <p className="label-caps text-cream/80">🛒 {v.situationLabel}</p>
        <p className="mt-0.5 text-sm leading-snug font-semibold">{label(turn.situation)}</p>
      </div>
      {level < 3 ? choices : null}
    </div>
  )

  /* The client: Karim at the till, with the receipt. */
  const shownTotal = snap.total
  const receipt = (
    <div className="mt-2 rounded-lg border-2 border-dashed border-edge/50 bg-paper p-2">
      <p className="mb-1 label-caps text-[10px] text-ink-soft">🧾 {v.receiptLabel}</p>
      <ul className="flex flex-col gap-0.5">
        {items.map((it, i) => {
          const line = snap.lines[i]
          const current = step?.item === i && kind !== 'total' && kind !== 'end'
          return (
            <li
              key={`${turn.who}-${i}`}
              className={`grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 rounded px-1 text-[11px] ${current ? 'bg-mustard/20' : ''}`}
            >
              <span className="truncate text-ink">
                <span aria-hidden="true">{it.icon}</span> {label(it.name)}
              </span>
              <span className="text-ink-soft tabular-nums">{money(it.price)}</span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={line ? `l-${line.amount}-${line.note ?? ''}` : 'wait'}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className={`min-w-14 text-right font-bold tabular-nums ${
                    !line ? 'font-normal text-ink-soft/60' : line.bad ? 'text-chili' : 'text-bottle dark:text-jade'
                  }`}
                >
                  {!line
                    ? `· ${v.receiptWaiting}`
                    : line.note === 'crash'
                      ? `💥 ${v.receiptCrash}`
                      : line.note === 'skip'
                        ? `${v.receiptSkipped}`
                        : signed(line.amount)}
                </motion.span>
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 border-t-2 border-dashed border-edge/40 px-1 pt-1 text-xs font-bold">
        <span className={snap.fail && snap.done ? 'text-chili' : 'text-ink'}>
          {op === 'vat' ? v.receiptVat : v.receiptOff}:{' '}
          <motion.span key={`t-${shownTotal}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="inline-block tabular-nums">
            {money(shownTotal)}
          </motion.span>
        </span>
        {snap.done && (
          <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`tabular-nums ${snap.fail ? 'text-chili' : 'text-ink'}`}>
            {v.receiptPay}: {money(payOf(snap.total))}
          </motion.span>
        )}
      </div>
    </div>
  )

  const clientNode = (
    <Node role={v.clientRole} title={v.tillTitle} active={active('client')} accent={badAt('client') ? FAIL_COLOR : accent}>
      <p className="-mt-1 mb-2 text-[11px] leading-snug text-ink-soft">🧑‍💼 {v.tillWho}</p>
      <motion.p
        key={`cart-${level}-${turnIdx}`}
        initial={{ opacity: 0, x: -8 }}
        animate={kind === 'order' ? { opacity: 1, x: 0, scale: [1, 1.06, 1] } : { opacity: 1, x: 0 }}
        className="inline-block max-w-full rounded-lg border-2 border-edge bg-mustard px-2 py-0.5 text-xs font-bold break-words text-on-accent shadow-hard-sm"
      >
        <span aria-hidden="true">{WHO_ICON[turn.who]}</span> {fill(v.cartLine, { who, count: num(items.length), sub: money(sub) })}
      </motion.p>
      {level === 1 && turnIdx === 2 && pick === 'ruleCheckout' && (
        <p className="mt-1.5 text-[11px] font-bold text-chili">
          <code lang="en" className="font-mono">
            checkout()
          </code>
          : {v.skipRuleChip}
        </p>
      )}
      {receipt}
      {bubbles('client')}
    </Node>
  )

  /* The items: level 1 item classes with their own methods, levels 2-3 ConcreteElements with accept(v). */
  interface MethodLine {
    method: string
    text: string
    mono?: boolean
    bad?: boolean
    tag?: string
    chip?: string
    dim?: boolean
  }
  const methodLines = (it: Item): MethodLine[] => {
    const k = it.kind
    if (level === 1) {
      const flat = turnIdx === 0 && pick === 'vatFlat'
      const lines: MethodLine[] = [
        {
          method: 'vat()',
          text: flat ? v.rateFlat : fill(v.rateVat, { rate: rate(VAT_RATE[k]) }),
          bad: flat && VAT_RATE[k] !== FLAT_RATE,
          tag: (turnIdx === 0 && pick !== null) || (turnIdx === 2 && k === 'food' && pick === 'ruleFood') ? v.editedTag : undefined,
          chip: turnIdx === 2 && k === 'food' && pick === 'ruleFood' ? v.ruleUnder500 : undefined,
          dim: turnIdx === 1,
        },
      ]
      if (turnIdx >= 1) {
        const missing = turnIdx === 1 && pick === 'discTwo' && k === 'food'
        lines.push({
          method: 'discount()',
          text: missing ? v.noDiscount : OFF_RATE[k] === 0 ? v.rateNone : fill(v.rateOff, { rate: rate(OFF_RATE[k]) }),
          bad: missing,
          tag: turnIdx === 1 && pick !== null && !missing ? v.editedTag : undefined,
          dim: turnIdx === 2,
        })
      }
      return lines
    }
    const cloth = level === 2 && turnIdx === 1 && pick === 'visitCloth' && k === 'electronics'
    const lines: MethodLine[] = [
      {
        method: 'accept(v)',
        text: `→ v.${VISIT[cloth ? 'clothing' : k]}(this)`,
        mono: true,
        bad: cloth,
        tag: cloth ? v.copiedTag : undefined,
      },
    ]
    if (level === 2 && turnIdx === 2 && pick === 'ruleElement' && k === 'food')
      lines.push({ method: 'vat()', text: v.neverCalled, bad: true, tag: v.newTag })
    return lines
  }

  const itemNodeView = (it: Item, i: number) => {
    const n = itemNode(i)
    const line = snap.lines[i]
    return (
      <Node
        key={`${turn.who}-${i}`}
        role={level === 1 ? v.noPatternRole : v.elementRole}
        title={CLS[it.kind]}
        active={active(n)}
        accent={badAt(n) ? FAIL_COLOR : accent}
        mono
        className={`!p-2.5 [&>div:first-child>span:last-child]:text-xs ${step?.item === i && step.node === n ? '!border-mustard' : ''}`}
      >
        <p className="-mt-2 mb-1 flex min-w-0 items-center gap-1 text-xs text-ink">
          <span aria-hidden="true">{it.icon}</span>
          <span className="min-w-0 truncate">{label(it.name)}</span>
          <span className="ml-auto shrink-0 font-bold tabular-nums">{money(it.price)}</span>
        </p>
        <ul className="flex flex-col gap-0.5">
          {methodLines(it).map((l) => (
            <li key={`${l.method}-${l.text}`} className={`min-w-0 leading-tight ${l.dim ? 'opacity-60' : ''}`}>
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <code lang="en" className={`font-mono text-[11px] font-bold ${l.bad ? 'text-chili' : 'text-ink'}`}>
                  {l.method}
                </code>
                <span
                  lang={l.mono ? 'en' : undefined}
                  className={`min-w-0 text-[11px] ${l.mono ? 'font-mono break-all' : 'break-words'} ${l.bad ? 'font-bold text-chili' : 'text-ink-soft'}`}
                >
                  {l.text}
                </span>
                {l.tag && <span className="text-[9px] font-bold text-chili">✏️ {l.tag}</span>}
              </span>
              {l.chip && (
                <span className="mt-0.5 inline-block rounded border border-bottle px-1 text-[10px] font-bold text-bottle dark:border-jade dark:text-jade">
                  {l.chip}
                </span>
              )}
            </li>
          ))}
        </ul>
        {line && level === 1 && !line.note && (
          <p className={`mt-1 text-[10px] font-bold tabular-nums ${line.bad ? 'text-chili' : 'text-bottle dark:text-jade'}`}>
            {line.bad ? '✗' : '✓'} {signed(line.amount)}
          </p>
        )}
        {bubbles(n)}
      </Node>
    )
  }

  const itemsGrid = (
    <div>
      <p className="mb-1.5 label-caps text-ink-soft">{level === 1 ? v.itemsLabelL1 : v.itemsLabel}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{items.map((it, i) => itemNodeView(it, i))}</div>
      {level === 1 && (
        <p className="mt-2 inline-block rounded border-2 border-chili bg-chili/10 px-1.5 text-[11px] font-bold text-chili">⚠ {v.scatterChip}</p>
      )}
    </div>
  )

  /* Levels 2-3: the Cart (ObjectStructure). */
  const cartNode = (
    <Node role={v.structureRole} title="Cart" active={active('cart')} accent={badAt('cart') ? FAIL_COLOR : accent} mono>
      <p className="-mt-1.5 text-[11px] text-ink-soft">{v.cartLoopFor}</p>
      <code
        lang="en"
        className={`inline-block rounded border-2 px-1.5 font-mono text-xs font-bold ${
          direct ? 'border-chili bg-chili/10 text-chili' : 'border-edge bg-mustard text-on-accent'
        }`}
      >
        {direct ? 'v.visitFood(item)' : 'item.accept(v)'}
      </code>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((it, i) => (
          <span
            key={`${turn.who}-${i}`}
            className={`rounded-md border-2 px-1.5 text-[11px] font-bold transition-colors ${
              step?.item === i && kind !== 'total' && kind !== 'end' ? 'border-edge bg-mustard text-on-accent' : 'border-edge/40 text-ink'
            }`}
          >
            <span aria-hidden="true">{it.icon}</span> {fill(v.itemNo, { n: num(i + 1) })}
          </span>
        ))}
      </div>
      {bubbles('cart')}
    </Node>
  )

  /* Levels 2-3: the ConcreteVisitor. */
  /** Which visit method this item ends up calling in the current turn. */
  const calledFor = (it: Item): Kind =>
    direct ? 'food' : level === 2 && turnIdx === 1 && pick === 'visitCloth' && it.kind === 'electronics' ? 'clothing' : it.kind
  const l3 = level === 3
  const ruleIn = level === 2 && turnIdx === 2 && pick === 'ruleVisitor'
  const visitorOff = l3 && !built
  const visitorNode = (
    <Node
      role={l3 && built ? `${v.visitorRole} · ${v.newTag}` : v.visitorRole}
      title={l3 ? 'EidDiscountVisitor' : 'VatVisitor'}
      active={active('visitor')}
      accent={badAt('visitor') ? FAIL_COLOR : l3 ? NEW_COLOR : accent}
      mono
      className={visitorOff ? 'opacity-70' : ''}
    >
      {visitorOff ? (
        <div className="-mt-1.5 flex flex-wrap gap-1.5">
          <p className="inline-block rounded border-2 border-dashed border-edge/50 px-1.5 text-[10px] font-bold text-ink-soft">⊘ {v.notBuilt}</p>
          <p lang="en" className="inline-block rounded border border-edge/50 px-1.5 text-[10px] font-bold text-ink-soft">
            {v.vatSameChip}
          </p>
        </div>
      ) : (
        <>
          <p lang="en" className="-mt-1.5 mb-1.5 font-mono text-[11px] text-ink-soft">
            {v.implementsLine}
          </p>
          <ul className="flex flex-col gap-1">
            {KINDS.map((k) => {
              const running = kind === 'visit' && step?.method === k
              const bad = running && Boolean(step?.bad)
              const doneHere = items.some((it, i) => snap.lines[i] !== null && calledFor(it) === k)
              const doneBad = items.some((it, i) => snap.lines[i]?.bad && calledFor(it) === k)
              const r = l3 ? OFF_RATE[k] : VAT_RATE[k]
              return (
                <li
                  key={k}
                  className={`flex min-w-0 items-start gap-1.5 rounded-md border-2 px-1.5 py-0.5 transition-colors ${
                    bad ? 'border-chili bg-chili/10' : running ? 'border-mustard bg-mustard/10' : 'border-transparent'
                  }`}
                >
                  {rowDot(running, doneHere, doneBad, l3 ? NEW_COLOR : BASE_COLOR)}
                  <div className="min-w-0">
                    <code lang="en" className="block font-mono text-[11px] font-bold break-all text-ink">
                      {VISIT[k]}({PARAM[k]})
                    </code>
                    <span className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-ink-soft">
                      {l3 ? (r === 0 ? v.rateNone : fill(v.rateOff, { rate: rate(r) })) : fill(v.rateVat, { rate: rate(r) })}
                      {k === 'food' && ruleIn && (
                        <span className="rounded border border-bottle px-1 text-[10px] font-bold text-bottle dark:border-jade dark:text-jade">
                          {v.ruleUnder500}
                        </span>
                      )}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-md border-2 border-edge bg-card px-2 py-0.5 text-xs font-bold">
            <code lang="en" className="font-mono text-ink-soft">
              {v.totalField} =
            </code>
            <motion.span
              key={`vt-${snap.total}`}
              initial={{ scale: 1.35 }}
              animate={{ scale: 1 }}
              className={`inline-block tabular-nums ${snap.fail ? 'text-chili' : 'text-ink'}`}
            >
              {money(snap.total)}
            </motion.span>
          </p>
        </>
      )}
      {bubbles('visitor')}
    </Node>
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
            {willSucceed ? '🧾' : fail === 'crash' ? '💥' : '🧐'}
          </motion.span>
          <span className="min-w-0 break-words">
            {willSucceed ? fill(v.resultOk, { who, pay: money(payOf(lastSnap?.total ?? 0)) }) : fail ? label(RESULT[fail]) : ''}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )

  /* L3 builder. */
  const builder = (
    <div className="mb-3 flex flex-col gap-3 rounded-lg border-2 border-dashed p-3" style={{ borderColor: NEW_COLOR }}>
      <p className="font-display font-bold text-ink">🎁 {v.builderTitle}</p>
      <div>
        <p className="label-caps text-ink-soft">{v.builderStep1}</p>
        <p className="mb-2 text-sm text-ink">{v.q1}</p>
        <div role="radiogroup" aria-label={v.builderStep1} className="grid grid-cols-1 gap-2">
          {(
            [
              ['methods', v.q1Methods],
              ['visitor', v.q1Visitor],
              ['ifVat', v.q1IfVat],
            ] as const
          ).map(([a, text]) => (
            <ChoiceButton
              key={a}
              selected={panel !== 'q1' && a === 'visitor'}
              color={NEW_COLOR}
              text={text}
              onClick={() => answerQ1(a)}
              animate={shake.anim(`q1-${a}`)}
              className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel !== 'q1' && a !== 'visitor' ? 'opacity-40' : ''}`}
            />
          ))}
        </div>
        {panel !== 'q1' && <NewCodeChip>+ class EidDiscountVisitor implements CartVisitor</NewCodeChip>}
      </div>

      {panel !== 'q1' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="label-caps text-ink-soft">{v.builderStep2}</p>
          <p className="mb-2 text-sm text-ink">{v.q2}</p>
          <div role="radiogroup" aria-label={v.builderStep2} className="grid grid-cols-1 gap-2">
            {(
              [
                ['accept', v.q2Accept],
                ['cart', v.q2Cart],
                ['none', v.q2None],
              ] as const
            ).map(([a, text]) => (
              <ChoiceButton
                key={a}
                selected={panel === 'ready' && a === 'none'}
                color={NEW_COLOR}
                text={text}
                onClick={() => answerQ2(a)}
                animate={shake.anim(`q2-${a}`)}
                className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel === 'ready' && a !== 'none' ? 'opacity-40' : ''}`}
              />
            ))}
          </div>
          {panel === 'ready' && <NewCodeChip>+ visitFood() · visitClothing() · visitElectronics()</NewCodeChip>}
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
            <Button variant="primary" onClick={openSale} data-game="open-branch">
              🎁 {v.serveIt}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  )

  // Connector labels follow the call in flight.
  const visitLabel = direct ? 'visitFood(item)' : step?.method ? `${VISIT[step.method]}(this)` : 'visit…(this)'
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
                    {'+ Food.points() { ??? } ×3'}
                  </code>
                </>
              )}
              {level === 2 && <p className="prose-text text-sm text-ink">{v.l2Summary}</p>}
              {level === 3 && (
                <Recap
                  title={v.recapTitle}
                  items={[
                    { icon: '🧮', text: v.recap1 },
                    { icon: '🧾', text: v.recap2 },
                    { icon: '🎁', text: v.recap3 },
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
                label={level === 1 ? (op === 'vat' ? 'item.vat()' : 'item.discount()') : `cart.checkout(${l3 ? 'eid' : 'vat'})`}
                down={Boolean(conn(1))}
                up={Boolean(conn(1, true))}
                downPacket={pkt(conn(1))}
                upPacket={pkt(conn(1, true))}
                runKey={player.index}
              />
              {level === 1 ? (
                itemsGrid
              ) : (
                <>
                  {cartNode}
                  <Connector
                    label="item.accept(v)"
                    down={Boolean(conn(2))}
                    up={Boolean(conn(2, true))}
                    downPacket={pkt(conn(2))}
                    upPacket={pkt(conn(2, true))}
                    runKey={player.index}
                  />
                  {itemsGrid}
                  <Connector
                    label={visitLabel}
                    down={Boolean(conn(3))}
                    up={Boolean(conn(3, true))}
                    downPacket={pkt(conn(3))}
                    upPacket={pkt(conn(3, true))}
                    runKey={player.index}
                  />
                  {visitorNode}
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
