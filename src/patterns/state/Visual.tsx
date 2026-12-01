import { AnimatePresence, motion } from 'framer-motion'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { ChoiceButton, GameHud, LevelCompleteCard, MissionBanner, NewCodeChip, Recap } from '@/components/game'
import { type Level, starsFor, useGameProgress, useShake } from '@/components/game/state'
import { Button } from '@/components/ui/Button'
import { StepControls } from '@/components/ui/StepControls'
import { Caption, Connector, Node, Packet, Stage } from '@/components/visual'
import { type PlayerStep, useStepPlayer } from '@/hooks/useStepPlayer'
import { formatNumber, formatTaka } from '@/lib/format'
import { fill } from '@/lib/template'
import type { CodeView, Lang, VisualProps } from '@/types/pattern'
import type { StateContent } from './content.en'

/*
 * "Nusrat's bike ride from Dhanmondi 27 to Banani": a 3-level game.
 *   Level 1  no pattern: Trip has a status string and every method checks it with its own if/else. The learner
 *            decides what one method checks; a missing check lets a driver steal the trip, charges ৳180 for no
 *            ride, or makes Cancel silently do nothing (`without`)
 *   Level 2  State: Trip delegates every press to its current state object. The learner picks which object
 *            decides (Accepted.cancel, the current state, Accepted.start) and watches it switch or refuse (`main`)
 *   Level 3  the learner builds WaitingForRider (2 questions): 1 new class, 1 changed transition line (`with`)
 * Every turn is a step timeline whose steps carry a snapshot of the trip, so the code panel and every node stay in sync.
 */

type Labels = StateContent['visual']
type LabelKey = keyof Labels

/* ------------------------------------------------------------------ */
/* The trip (made-up app, fares and fees)                              */
/* ------------------------------------------------------------------ */

type Btn = 'accept' | 'arrive' | 'start' | 'finish' | 'cancel'
type St = 'requested' | 'accepted' | 'waiting' | 'onTrip' | 'completed' | 'cancelled'
type Who = 'karim' | 'nusrat' | 'jamal' | 'glitch'
interface Press {
  btn: Btn
  by: Who
}

const FARE = 180
const LATE_FEE = 50
const WAIT_FEE = 20
const NO_SHOW_FEE = 70
const FREE_MINUTES = 5

const CLASS: Record<St, string> = {
  requested: 'Requested',
  accepted: 'Accepted',
  waiting: 'WaitingForRider',
  onTrip: 'OnTrip',
  completed: 'Completed',
  cancelled: 'Cancelled',
}
const BTN_LABEL: Record<Btn, LabelKey> = {
  accept: 'btnAccept',
  arrive: 'btnArrive',
  start: 'btnStart',
  finish: 'btnFinish',
  cancel: 'btnCancel',
}
const WHO_LABEL: Record<Who, LabelKey> = { karim: 'whoKarim', nusrat: 'whoNusrat', jamal: 'whoJamal', glitch: 'whoGlitch' }
const WHO_ICON: Record<Who, string> = { karim: '🏍️', nusrat: '🧕', jamal: '🛵', glitch: '📵' }

type L1Opt = 'guardAccept' | 'noGuard' | 'finishCheck' | 'finishNoCheck' | 'cancelFee' | 'cancelFree'
type L2Opt = 'inState' | 'inTrip' | 'stateDecides' | 'appJumps' | 'acceptedStart' | 'nobody'
type Opt = L1Opt | L2Opt
const OPT_LABEL: Record<Opt, LabelKey> = {
  guardAccept: 'optGuardAccept',
  noGuard: 'optNoGuard',
  finishCheck: 'optFinishCheck',
  finishNoCheck: 'optFinishNoCheck',
  cancelFee: 'optCancelFee',
  cancelFree: 'optCancelFree',
  inState: 'optInState',
  inTrip: 'optInTrip',
  stateDecides: 'optStateDecides',
  appJumps: 'optAppJumps',
  acceptedStart: 'optAcceptedStart',
  nobody: 'optNobody',
}

interface Turn {
  situation: LabelKey
  ask?: LabelKey
  choices?: Opt[]
  start: St
  presses: Press[]
  /** Level 3: minutes Karim waits at the pickup. */
  waited?: number
}

const TURNS: Record<Level, Turn[]> = {
  1: [
    {
      situation: 'sit1-1',
      ask: 'ask1-1',
      choices: ['guardAccept', 'noGuard'],
      start: 'requested',
      presses: [
        { btn: 'accept', by: 'karim' },
        { btn: 'accept', by: 'jamal' },
      ],
    },
    {
      situation: 'sit1-2',
      ask: 'ask1-2',
      choices: ['finishNoCheck', 'finishCheck'],
      start: 'requested',
      presses: [
        { btn: 'finish', by: 'glitch' },
        { btn: 'accept', by: 'karim' },
      ],
    },
    {
      situation: 'sit1-3',
      ask: 'ask1-3',
      choices: ['cancelFree', 'cancelFee'],
      start: 'requested',
      presses: [
        { btn: 'accept', by: 'karim' },
        { btn: 'cancel', by: 'nusrat' },
      ],
    },
  ],
  2: [
    {
      situation: 'sit2-1',
      ask: 'ask2-1',
      choices: ['inTrip', 'inState'],
      start: 'requested',
      presses: [
        { btn: 'accept', by: 'karim' },
        { btn: 'cancel', by: 'nusrat' },
      ],
    },
    {
      situation: 'sit2-2',
      ask: 'ask2-2',
      choices: ['appJumps', 'stateDecides'],
      start: 'requested',
      presses: [
        { btn: 'finish', by: 'glitch' },
        { btn: 'cancel', by: 'nusrat' },
      ],
    },
    {
      situation: 'sit2-3',
      ask: 'ask2-3',
      choices: ['nobody', 'acceptedStart'],
      start: 'accepted',
      presses: [
        { btn: 'start', by: 'karim' },
        { btn: 'finish', by: 'karim' },
      ],
    },
  ],
  3: [
    {
      situation: 'sit3-1',
      start: 'accepted',
      waited: 7,
      presses: [
        { btn: 'arrive', by: 'karim' },
        { btn: 'start', by: 'karim' },
      ],
    },
    {
      situation: 'sit3-2',
      start: 'accepted',
      waited: 10,
      presses: [
        { btn: 'arrive', by: 'karim' },
        { btn: 'cancel', by: 'karim' },
      ],
    },
    {
      situation: 'sit3-3',
      start: 'accepted',
      waited: 2,
      presses: [
        { btn: 'arrive', by: 'karim' },
        { btn: 'start', by: 'karim' },
        { btn: 'finish', by: 'karim' },
      ],
    },
  ],
}
/** Level 1, turn 1 is a guided tutorial: the right choice is pre-selected. */
const TUTORIAL_PICK: Opt = 'guardAccept'
const LEVEL_ICON: Record<Level, string> = { 1: '🧾', 2: '🚦', 3: '⏱️' }

const FAIL_COLOR = '#B91C1C'
const STATE_COLOR = '#0E7490'
const NEW_COLOR = '#C2410C'
const OK_COLOR = '#0b6b4f'
const PRESS_COLOR = '#7C3AED'

/* ------------------------------------------------------------------ */
/* Rules                                                               */
/* ------------------------------------------------------------------ */

interface Rule {
  to?: St
  fee?: number
  ping?: boolean
}

/** What the state object `st` does with `btn` (null: not overridden, BaseState refuses). */
function ruleFor(level: Level, turnIdx: number, pick: Opt | null, st: St, btn: Btn, waited: number): Rule | null {
  if (st === 'requested') {
    if (btn === 'accept') return { to: 'accepted' }
    if (btn === 'cancel') return { to: 'cancelled', fee: 0 }
  }
  if (st === 'accepted') {
    if (btn === 'arrive') return level === 3 ? { to: 'waiting' } : { ping: true }
    if (btn === 'start') return level === 2 && turnIdx === 2 && pick === 'nobody' ? null : { to: 'onTrip' }
    if (btn === 'cancel') return level === 2 && turnIdx === 0 && pick === 'inTrip' ? null : { to: 'cancelled', fee: LATE_FEE }
  }
  if (st === 'waiting') {
    if (btn === 'start') return { to: 'onTrip', fee: waited > FREE_MINUTES ? WAIT_FEE : 0 }
    if (btn === 'cancel') return { to: 'cancelled', fee: NO_SHOW_FEE }
  }
  if (st === 'onTrip' && btn === 'finish') return { to: 'completed', fee: FARE }
  return null
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

type Kind = 'press' | 'check' | 'delegate' | 'decide' | 'refuse' | 'set' | 'own-if' | 'app-jump' | 'wait' | 'react' | 'end'
type NodeId = 'client' | 'trip' | St
type Fail = 'stolen' | 'bogus' | 'ignored' | 'ghost' | 'unpaid'

interface Conn {
  n: 1 | 2 | 3
  text: string
  color: string
}
interface Say {
  text: string
  tone: 'in' | 'bad'
}
interface Snap {
  st: St
  paid: number
  driver: Who | null
  waited: number | null
  fail: Fail | null
}
interface GameStep extends PlayerStep {
  kind: Kind
  caption: string
  cv: Record<string, string>
  node: NodeId
  conns: Conn[]
  say: Say[]
  press?: Press
  /** Level 1: the method whose status check runs. */
  handler?: Btn
  snap: Snap
}

const DURATION: Partial<Record<Kind, number>> = {
  press: 1300,
  check: 2000,
  delegate: 1500,
  decide: 2000,
  refuse: 2000,
  set: 1600,
  'own-if': 2200,
  'app-jump': 2200,
  wait: 1600,
  react: 2300,
  end: 1800,
}

function initSnap(level: Level, turnIdx: number): Snap {
  const turn = TURNS[level][turnIdx]
  return { st: turn.start, paid: 0, driver: turn.start === 'requested' ? null : 'karim', waited: null, fail: null }
}

/** ৳ collected fairly in a turn that ends well. */
const earnedIn = (snap: Snap) => (snap.fail ? 0 : snap.paid)

/** Builds a turn's timeline. `add` applies a change to the trip, then records a step. */
function buildSteps(level: Level, turnIdx: number, pick: Opt | null, v: Labels, lang: Lang): GameStep[] {
  const turn = TURNS[level][turnIdx]
  if (level < 3 && !pick) return []
  const out: GameStep[] = []
  let s = initSnap(level, turnIdx)
  const money = (n: number) => formatTaka(n, lang)
  const l1 = level === 1
  const l3 = level === 3
  const waited = turn.waited ?? 0
  const lastBtn = turn.presses[turn.presses.length - 1].btn

  const add = (
    kind: Kind,
    node: NodeId,
    codeStep: string,
    opts: { caption?: string; cv?: Record<string, string>; conns?: Conn[]; say?: Say[]; press?: Press; handler?: Btn; change?: (x: Snap) => Snap } = {},
  ) => {
    if (opts.change) s = opts.change(s)
    out.push({
      id: `${kind}-${out.length}`,
      codeStep,
      duration: DURATION[kind] ?? 1300,
      kind,
      caption: opts.caption ?? kind,
      cv: {
        state: CLASS[s.st],
        paid: money(s.paid),
        driver: s.driver ? v[WHO_LABEL[s.driver]] : '',
        min: formatNumber(waited, lang),
        ...(opts.cv ?? {}),
      },
      node,
      conns: opts.conns ?? [],
      say: opts.say ?? [],
      press: opts.press,
      handler: opts.handler,
      snap: s,
    })
  }

  const pressStep = (p: Press) =>
    add('press', 'client', l1 ? 'l1-press' : l3 ? `w-press-${p.btn}` : `press-${p.btn}`, {
      caption: l1 ? 'l1-press' : 'press',
      cv: { who: v[WHO_LABEL[p.by]], btn: v[BTN_LABEL[p.btn]], method: p.btn },
      press: p,
      conns: [{ n: 1, text: `trip.${p.btn}()`, color: PRESS_COLOR }],
    })

  /* ---------------- level 1: a status string, checked in every method ---------------- */
  const l1Handle = (p: Press) => {
    const check = (caption: string, codeStep: string, opts: { fee?: number; change?: (x: Snap) => Snap; refuse?: boolean } = {}) =>
      add(opts.refuse ? 'refuse' : 'check', 'trip', codeStep, {
        caption,
        handler: p.btn,
        cv: { fee: money(opts.fee ?? 0) },
        change: opts.change,
      })
    if (p.btn === 'accept') {
      if (s.st === 'requested') check('l1-accept-ok', 'l1-accept', { change: (x) => ({ ...x, st: 'accepted', driver: p.by }) })
      else if (turnIdx === 0 && pick === 'noGuard')
        check('l1-accept-stolen', 'l1-accept', { change: (x) => ({ ...x, driver: p.by, fail: 'stolen' }) })
      else check('l1-accept-refused', 'l1-accept', { refuse: true })
    } else if (p.btn === 'start') {
      if (s.st === 'accepted') check('l1-start-ok', 'l1-start', { change: (x) => ({ ...x, st: 'onTrip' }) })
      else check('l1-start-refused', 'l1-start', { refuse: true })
    } else if (p.btn === 'finish') {
      if (pick === 'finishNoCheck')
        check('l1-finish-bogus', 'l1-finish', { fee: FARE, change: (x) => ({ ...x, st: 'completed', paid: x.paid + FARE, fail: 'bogus' }) })
      else if (s.st === 'onTrip') check('l1-finish-ok', 'l1-finish', { fee: FARE, change: (x) => ({ ...x, st: 'completed', paid: x.paid + FARE }) })
      else check('l1-finish-refused', 'l1-finish', { refuse: true })
    } else if (p.btn === 'cancel') {
      if (s.st === 'requested') check('l1-cancel-free', 'l1-cancel', { change: (x) => ({ ...x, st: 'cancelled' }) })
      else if (s.st === 'accepted' && pick === 'cancelFee')
        check('l1-cancel-fee', 'l1-cancel-fee', { fee: LATE_FEE, change: (x) => ({ ...x, st: 'cancelled', paid: x.paid + LATE_FEE }) })
      else check('l1-cancel-ignored', 'l1-cancel', { refuse: true, change: (x) => ({ ...x, fail: 'ignored' }) })
    }
  }

  /* ---------------- levels 2-3: Trip delegates to its state object ---------------- */
  const decideCode = (st: St, btn: Btn, phase: 'decide' | 'set') => {
    if (!l3) return phase === 'set' ? 'set-state' : `${st === 'onTrip' ? 'ontrip' : st}-${btn}`
    if (st === 'accepted') return 'w-arrive'
    if (st === 'waiting') return btn === 'cancel' ? 'w-cancel' : phase === 'decide' ? 'w-wait' : 'w-start'
    return 'w-other'
  }
  const setTo = (to: St, from: St, p: Press) =>
    add('set', to, decideCode(from, p.btn, 'set'), {
      caption: 'set',
      cv: { to: CLASS[to] },
      conns: [{ n: 3, text: `→ ${CLASS[to]}`, color: OK_COLOR }],
      change: (x) => ({ ...x, st: to, driver: to === 'accepted' ? p.by : x.driver }),
    })

  const l2Handle = (p: Press) => {
    // Level 2 wrong answers that skip the state object.
    if (level === 2 && turnIdx === 0 && pick === 'inTrip' && p.btn === 'cancel') {
      add('own-if', 'trip', 'delegate-cancel', {
        caption: 'own-if',
        cv: { fee: money(LATE_FEE) },
        change: (x) => ({ ...x, paid: x.paid + LATE_FEE, fail: 'ghost' }),
      })
      return
    }
    if (level === 2 && turnIdx === 1 && pick === 'appJumps' && p.btn === 'finish') {
      add('app-jump', 'client', 'press-finish', {
        caption: 'app-jump',
        cv: { fee: money(FARE) },
        conns: [{ n: 1, text: `charge(${FARE})!`, color: FAIL_COLOR }],
        change: (x) => ({ ...x, paid: x.paid + FARE, fail: 'bogus' }),
      })
      setTo('completed', 'onTrip', p)
      return
    }

    const from = s.st
    add('delegate', 'trip', l3 ? 'w-trip' : `delegate-${p.btn}`, {
      caption: 'delegate',
      cv: { method: p.btn },
      conns: [{ n: 2, text: `${p.btn}(this)`, color: STATE_COLOR }],
    })
    const rule = ruleFor(level, turnIdx, pick, from, p.btn, waited)
    if (!rule) {
      add('refuse', from, l3 ? 'w-trip' : `refuse-${p.btn}`, {
        caption: 'refuse',
        cv: { method: p.btn },
        say: [{ text: `🚫 ${v.notAllowed}`, tone: 'bad' }],
        // Level 2, turn 3 (nobody switches to OnTrip): the ride happened, but Finish is refused.
        change: (x) => (level === 2 && pick === 'nobody' && p.btn === 'finish' ? { ...x, fail: 'unpaid' } : x),
      })
      return
    }
    const fee = rule.fee ?? 0
    let caption = `${from}-${p.btn}`
    if (from === 'accepted' && p.btn === 'arrive' && l3) caption = 'accepted-arrive-new'
    if (from === 'waiting' && p.btn === 'start' && fee === 0) caption = 'waiting-start-free'
    add('decide', from, decideCode(from, p.btn, 'decide'), {
      caption,
      cv: { fee: money(fee) },
      say: rule.ping ? [{ text: v.pingBubble, tone: 'in' }] : fee > 0 ? [{ text: fill(v.chargeBubble, { fee: money(fee) }), tone: 'in' }] : [],
      change: (x) => ({ ...x, paid: x.paid + fee }),
    })
    if (rule.to) setTo(rule.to, from, p)
    if (rule.to === 'waiting') {
      add('wait', 'waiting', 'w-wait', { caption: 'wait', change: (x) => ({ ...x, waited }) })
    }
  }

  for (const p of turn.presses) {
    pressStep(p)
    if (l1) l1Handle(p)
    else l2Handle(p)
  }

  /* ---------------- ending ---------------- */
  const endCode = l1 ? 'l1-press' : l3 ? `w-press-${lastBtn}` : `press-${lastBtn}`
  const f = s.fail
  if (f) {
    const node: NodeId = f === 'bogus' ? 'trip' : 'client'
    const text =
      f === 'stolen'
        ? v.reactStolen
        : f === 'bogus'
          ? fill(v.reactBogus, { paid: money(s.paid) })
          : f === 'ignored'
            ? v.reactIgnored
            : f === 'ghost'
              ? v.reactGhost
              : v.reactUnpaid
    add('react', node, endCode, { caption: `react-${f}`, say: [{ text, tone: 'bad' }] })
  }
  const okCaption = l3 ? `l3-done-${turnIdx + 1}` : `l${level}-ok-${turnIdx + 1}`
  add('end', f ? (f === 'bogus' ? 'trip' : 'client') : l1 ? 'trip' : s.st, endCode, {
    caption: f ? `l${level}-fail-${pick}` : okCaption,
    cv: { coins: money(earnedIn(s)) },
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Visual                                                              */
/* ------------------------------------------------------------------ */

export default function StateVisual({ content, lang, onCodeStep, onCodeView }: VisualProps<StateContent>) {
  const v = content.visual
  const captions: Record<string, string> = content.steps
  const label = (key: LabelKey) => v[key]
  const money = (n: number) => formatTaka(n, lang)
  const num = (n: number) => formatNumber(n, lang)

  const { progress, addCoins, completeLevel, reset: resetProgress } = useGameProgress('dpp-state-game')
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
  const ready = level === 3 ? built : pick !== null
  const steps = useMemo(() => (ready ? buildSteps(level, turnIdx, pick, v, lang) : []), [ready, level, turnIdx, pick, v, lang])
  const player = useStepPlayer(steps)
  const step = player.step
  const kind = step?.kind ?? null
  const busy = player.index >= 0
  const snap = step?.snap ?? initSnap(level, turnIdx)

  const lastSnap = steps.length ? steps[steps.length - 1].snap : null
  const willSucceed = Boolean(lastSnap && !lastSnap.fail)
  const outcome: 'ok' | 'fail' | null = player.done ? (willSucceed ? 'ok' : 'fail') : null
  const pendingCoins = outcome === 'ok' && lastSnap ? earnedIn(lastSnap) : 0
  const accent = level === 1 ? FAIL_COLOR : level === 3 ? NEW_COLOR : STATE_COLOR

  /* ---------------- code panel sync ---------------- */

  const view: CodeView = level === 1 ? 'without' : level === 2 ? 'main' : 'with'
  useEffect(() => {
    onCodeView?.(view)
  }, [view, onCodeView])
  useEffect(() => () => onCodeView?.('main'), [onCodeView])

  let idleCode: string | null
  if (levelDone) idleCode = null
  else if (level === 1)
    idleCode = turnIdx === 0 ? 'l1-accept' : turnIdx === 1 ? 'l1-finish' : pick === 'cancelFee' ? 'l1-cancel-fee' : 'l1-cancel'
  else if (level === 2)
    idleCode =
      turnIdx === 0
        ? pick === 'inTrip'
          ? 'delegate-cancel'
          : 'accepted-cancel'
        : turnIdx === 1
          ? pick === 'appJumps'
            ? 'set-state'
            : 'refuse-finish'
          : pick === 'nobody'
            ? 'refuse-start'
            : 'accepted-start'
  else idleCode = panel === 'q1' ? 'build-iface' : panel === 'q2' ? 'build-edit' : panel === 'ready' ? 'build-same' : 'w-press-arrive'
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

  const answerQ1 = (a: 'state' | 'tripIf' | 'subTrip') => {
    if (panel !== 'q1') return
    if (a === 'state') {
      setHint(null)
      setPanel('q2')
      return
    }
    shake.bump(`q1-${a}`)
    setMistakes((m) => m + 1)
    setHint({ key: `wrong-q1-${a}` })
  }

  const answerQ2 = (a: 'oneLine' | 'everyState' | 'tripToo') => {
    if (panel !== 'q2') return
    if (a === 'oneLine') {
      setHint(null)
      setPanel('ready')
      return
    }
    shake.bump(`q2-${a}`)
    setMistakes((m) => m + 1)
    setHint({ key: `wrong-q2-${a}` })
  }

  const tryIt = () => {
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
  const btnText = (b: Btn) => label(BTN_LABEL[b])
  const lastPress = [...steps.slice(0, player.index + 1)].reverse().find((x) => x.press)?.press ?? null
  const conn = (n: 1 | 2 | 3) => step?.conns.find((c) => c.n === n)
  const pkt = (c: Conn | undefined): ReactNode => (c ? <Packet color={c.color}>{c.text}</Packet> : null)

  /** Speech bubbles popping up inside a node. */
  const bubbles = (n: NodeId) => (
    <AnimatePresence mode="popLayout" initial={false}>
      {sayAt(n).map((m, i) => (
        <motion.p
          key={`${player.index}-${i}`}
          initial={{ opacity: 0, y: 8, scale: 0.85 }}
          animate={m.tone === 'bad' && step?.kind === 'refuse' ? { opacity: 1, y: 0, scale: 1, x: [0, -6, 6, -3, 3, 0] } : { opacity: 1, y: 0, scale: 1 }}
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

  /* The turn card: situation, dots, the learner's choice. */
  const choices =
    turn.choices &&
    (busy && pick ? (
      <p className="mt-3 rounded-md border-2 border-dashed border-edge/50 px-2 py-1 text-xs font-bold text-ink">
        <span className="label-caps text-ink-soft">{v.yourChoice}:</span> <span className="break-words">{optText(pick)}</span>
      </p>
    ) : (
      <>
        <p id="st-pick-label" className="mt-3 mb-1.5 label-caps text-ink-soft">
          {turn.ask ? label(turn.ask) : ''}
        </p>
        <div role="radiogroup" aria-labelledby="st-pick-label" className="grid grid-cols-1 gap-1.5">
          {turn.choices.map((o) => (
            <ChoiceButton
              key={o}
              selected={pick === o}
              color={accent}
              text={optText(o)}
              onClick={() => choose(o)}
              animate={shake.anim(`o-${o}`)}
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
        <p className="label-caps text-cream/80">🏍️ {v.situationLabel}</p>
        <p className="mt-0.5 text-sm leading-snug font-semibold">{label(turn.situation)}</p>
      </div>
      {level < 3 ? choices : null}
    </div>
  )

  /* The client: the app's buttons. */
  const buttons: Btn[] = level === 1 ? ['accept', 'start', 'finish', 'cancel'] : ['accept', 'arrive', 'start', 'finish', 'cancel']
  const pressing = kind === 'press' || kind === 'app-jump' ? (step?.press ?? lastPress) : null
  const clientNode = (
    <Node role={v.clientRole} title={v.appName} active={active('client')} accent={kind === 'app-jump' ? FAIL_COLOR : accent}>
      <p className="-mt-1 mb-2 text-[11px] leading-snug text-ink-soft">📱 {v.clientWho}</p>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
        {buttons.map((b) => {
          const on = kind === 'press' && step?.press?.btn === b
          const jump = kind === 'app-jump' && b === 'finish'
          return (
            <motion.span
              key={b}
              animate={on || jump ? { scale: [1, 0.85, 1.1, 1] } : { scale: 1 }}
              transition={{ duration: 0.45 }}
              className={`grid min-h-8 place-items-center rounded-lg border-2 border-edge px-1 text-center text-[11px] leading-tight font-bold ${
                jump ? 'bg-chili text-cream shadow-hard-sm' : on ? 'bg-mustard text-on-accent shadow-hard-sm' : 'bg-paper text-ink'
              }`}
            >
              {btnText(b)}
            </motion.span>
          )
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {pressing && (
          <motion.p
            key={`by-${player.index}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 text-xs font-bold break-words text-ink"
          >
            <span aria-hidden="true">{WHO_ICON[pressing.by]}</span> {fill(v.pressedBy, { who: label(WHO_LABEL[pressing.by]), btn: btnText(pressing.btn) })}
          </motion.p>
        )}
      </AnimatePresence>
      {bubbles('client')}
    </Node>
  )

  /* The context: the trip. */
  const paidFlash = kind === 'decide' || kind === 'own-if' || kind === 'app-jump' || kind === 'check'
  const l1Checks: { btn: Btn; text: string | null }[] = [
    { btn: 'accept', text: turnIdx === 0 && pick === 'noGuard' ? null : "if (status == 'requested')" },
    { btn: 'start', text: "if (status == 'accepted')" },
    { btn: 'finish', text: turnIdx === 1 && pick === 'finishCheck' ? "if (status == 'onTrip')" : turnIdx === 2 ? "if (status == 'onTrip')" : null },
    {
      btn: 'cancel',
      text: turnIdx === 2 && pick === 'cancelFee' ? "if 'requested' · else if 'accepted' ৳50" : "if (status == 'requested')",
    },
  ]
  const checksCount =
    l1Checks.filter((c) => c.text).length + (turnIdx === 2 && pick === 'cancelFee' ? 1 : 0)
  const showOwnIf = level === 2 && turnIdx === 0 && pick === 'inTrip'
  const tripNode = (
    <Node
      role={level === 1 ? v.noPatternRole : v.contextRole}
      title="Trip"
      active={active('trip')}
      accent={kind === 'own-if' || (kind === 'react' && step?.node === 'trip') ? FAIL_COLOR : accent}
      mono
    >
      <p className="-mt-1.5 mb-2 text-[11px] leading-snug break-words text-ink-soft">🧕 {fill(v.tripWho, { fare: money(FARE) })}</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0 rounded-lg border-2 border-edge/50 px-2 py-1">
          <p className="label-caps text-[10px] text-ink-soft">{v.driverLabel}</p>
          <motion.p
            key={snap.driver ?? 'none'}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`truncate text-xs font-bold ${snap.fail === 'stolen' ? 'text-chili' : 'text-ink'}`}
          >
            {snap.driver ? `${WHO_ICON[snap.driver]} ${label(WHO_LABEL[snap.driver])}` : v.noDriver}
          </motion.p>
        </div>
        <div className="min-w-0 rounded-lg border-2 border-edge/50 px-2 py-1">
          <p className="label-caps text-[10px] text-ink-soft">{v.paidLabel}</p>
          <motion.p
            key={`paid-${snap.paid}`}
            initial={paidFlash && snap.paid > 0 ? { scale: 1.35 } : false}
            animate={{ scale: 1 }}
            className={`font-display text-lg leading-none font-extrabold tabular-nums ${snap.fail === 'bogus' || snap.fail === 'ghost' ? 'text-chili' : 'text-ink'}`}
          >
            {money(snap.paid)}
          </motion.p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.code
            key={snap.st}
            lang="en"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            className={`rounded border-2 px-1.5 font-mono text-xs font-bold ${
              level === 1 ? 'border-edge/50 bg-paper text-ink' : 'border-edge bg-mustard text-on-accent'
            }`}
          >
            {level === 1 ? `status = '${snap.st}'` : `state = new ${CLASS[snap.st]}()`}
          </motion.code>
        </AnimatePresence>
      </div>
      {level === 1 ? (
        <div className="mt-2">
          <p className="mb-1 label-caps text-[10px] text-ink-soft">{v.handlersLabel}</p>
          <ul className="flex flex-col gap-1">
            {l1Checks.map((c) => {
              const on = (kind === 'check' || kind === 'refuse') && step?.handler === c.btn
              return (
                <li
                  key={c.btn}
                  className={`flex min-w-0 items-center gap-1.5 rounded-md border-2 px-1.5 py-0.5 transition-colors ${
                    on ? 'border-chili bg-chili/10' : 'border-transparent'
                  }`}
                >
                  <code lang="en" className="w-14 shrink-0 font-mono text-[11px] font-bold text-ink">
                    {c.btn}()
                  </code>
                  {c.text ? (
                    <code lang="en" className="min-w-0 truncate font-mono text-[10px] text-ink-soft">
                      {c.text}
                    </code>
                  ) : (
                    <span className="text-[10px] font-bold text-chili">⚠ {v.noCheck}</span>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="mt-1.5 inline-block rounded border-2 border-chili bg-chili/10 px-1.5 text-[11px] font-bold text-chili">
            ✏️ {fill(v.checksCount, { n: num(checksCount) })}
          </p>
        </div>
      ) : (
        <>
          <p className="mt-2 text-[11px] leading-snug text-ink-soft">↪ {v.delegatesNote}</p>
          {showOwnIf && (
            <p
              lang="en"
              className="mt-1.5 inline-block max-w-full truncate rounded border-2 border-chili bg-chili/10 px-1.5 font-mono text-[11px] font-bold text-chili"
            >
              {v.ownIfChip}
            </p>
          )}
        </>
      )}
      {bubbles('trip')}
    </Node>
  )

  /* Levels 2-3: the state objects. */
  const stateList: St[] =
    level === 3 ? ['requested', 'accepted', 'waiting', 'onTrip', 'completed', 'cancelled'] : ['requested', 'accepted', 'onTrip', 'completed', 'cancelled']
  const ruleLines = (st: St): { text: string; changed?: boolean }[] => {
    const lines: { text: string; changed?: boolean }[] = []
    for (const b of ['accept', 'arrive', 'start', 'finish', 'cancel'] as Btn[]) {
      const r = ruleFor(level, turnIdx, pick, st, b, turn.waited ?? 0)
      if (!r) continue
      const btn = btnText(b)
      if (r.ping) lines.push({ text: fill(v.rulePing, { btn }) })
      else if (st === 'waiting' && b === 'start') lines.push({ text: fill(v.ruleWait, { btn, fee: money(WAIT_FEE) }) })
      else if (r.to && r.fee !== undefined) lines.push({ text: fill(v.ruleFee, { btn, fee: money(r.fee), to: CLASS[r.to] }) })
      else if (r.to) lines.push({ text: fill(v.ruleTo, { btn, to: CLASS[r.to] }), changed: level === 3 && st === 'accepted' && b === 'arrive' })
    }
    return lines
  }
  const stateNode = (st: St) => {
    const current = snap.st === st
    const isNew = st === 'waiting'
    const off = isNew && !built
    const lines = ruleLines(st)
    const refusedHere = step?.node === st && kind === 'refuse'
    return (
      <motion.div
        key={st}
        layout
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`min-w-0 ${isNew ? 'col-span-2 sm:col-span-1' : ''}`}
      >
        <Node
          role={isNew && built ? `${v.stateRole} · ${v.newTag}` : v.stateRole}
          title={CLASS[st]}
          active={active(st)}
          accent={refusedHere ? FAIL_COLOR : isNew ? NEW_COLOR : accent}
          mono
          className={`h-full !p-2.5 [&>div:first-child>span:last-child]:text-xs [&>div:first-child>span:last-child]:[overflow-wrap:anywhere] ${off ? 'opacity-60' : ''} ${current ? '!border-mustard' : ''}`}
        >
          <div className="-mt-1.5">
            {current && (
              <motion.span
                key={`cur-${st}`}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-1 inline-block rounded border-2 border-edge bg-mustard px-1.5 text-[10px] font-bold text-on-accent"
              >
                ● {v.currentTag}
              </motion.span>
            )}
            {off ? (
              <p className="inline-block rounded border-2 border-dashed border-edge/50 px-1.5 text-[10px] font-bold text-ink-soft">⊘ {v.notBuilt}</p>
            ) : lines.length ? (
              <ul className="flex flex-col gap-0.5">
                {lines.map((l) => (
                  <li key={l.text} className={`text-[11px] leading-snug break-words ${l.changed ? 'font-bold text-chili' : 'text-ink'}`}>
                    {l.text}
                    {l.changed && <span className="mt-0.5 block w-fit rounded border border-chili px-1 text-[10px]">✎ {v.editedTag}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] leading-snug text-ink-soft">🚫 {v.ruleNone}</p>
            )}
            {isNew && snap.waited !== null && (
              <motion.p
                key={`w-${snap.waited}`}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                className={`mt-1 inline-block rounded border-2 px-1.5 text-[11px] font-bold ${
                  snap.waited > FREE_MINUTES ? 'border-chili bg-chili/10 text-chili' : 'border-edge/40 text-ink'
                }`}
              >
                {fill(v.waited, { min: num(snap.waited) })}
              </motion.p>
            )}
          </div>
          {bubbles(st)}
        </Node>
      </motion.div>
    )
  }
  const statesGrid = (
    <div>
      <p className="mb-1.5 label-caps text-ink-soft">{v.statesLabel}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{stateList.map((st) => stateNode(st))}</div>
    </div>
  )

  const ifaces = (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Node role={v.stateIfaceRole} title="TripState" active={false} accent={STATE_COLOR} mono className="!bg-paper !p-2.5">
        <p lang="en" className="-mt-1.5 font-mono text-[11px] text-ink-soft">
          {v.stateIfaceNote}
        </p>
      </Node>
      <Node role={v.baseRole} title="BaseState" active={false} accent={STATE_COLOR} mono className="!bg-paper !p-2.5">
        <p className="-mt-1.5 text-[11px] text-ink-soft">🚫 {v.baseNote}</p>
      </Node>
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
            {willSucceed ? '✅' : fail === 'bogus' ? '💸' : fail === 'stolen' ? '🏍️' : '😩'}
          </motion.span>
          {willSucceed
            ? lastSnap && lastSnap.paid > 0
              ? fill(v.resultPaid, { coins: money(lastSnap.paid) })
              : v.resultSafe
            : fail === 'stolen'
              ? v.resultStolen
              : fail === 'bogus'
                ? v.resultBogus
                : fail === 'ignored'
                  ? v.resultIgnored
                  : fail === 'ghost'
                    ? v.resultGhost
                    : v.resultUnpaid}
        </motion.div>
      )}
    </AnimatePresence>
  )

  /* L3 builder. */
  const builder = (
    <div className="mb-3 flex flex-col gap-3 rounded-lg border-2 border-dashed p-3" style={{ borderColor: NEW_COLOR }}>
      <p className="font-display font-bold text-ink">⏱️ {v.builderTitle}</p>
      <div>
        <p className="label-caps text-ink-soft">{v.builderStep1}</p>
        <p className="mb-2 text-sm text-ink">{v.q1}</p>
        <div role="radiogroup" aria-label={v.builderStep1} className="grid grid-cols-1 gap-2">
          {(
            [
              ['tripIf', v.q1TripIf],
              ['state', v.q1State],
              ['subTrip', v.q1SubTrip],
            ] as const
          ).map(([a, text]) => (
            <ChoiceButton
              key={a}
              selected={panel !== 'q1' && a === 'state'}
              color={NEW_COLOR}
              text={text}
              onClick={() => answerQ1(a)}
              animate={shake.anim(`q1-${a}`)}
              className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel !== 'q1' && a !== 'state' ? 'opacity-40' : ''}`}
            />
          ))}
        </div>
        {panel !== 'q1' && <NewCodeChip>+ class WaitingForRider extends BaseState</NewCodeChip>}
      </div>

      {panel !== 'q1' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="label-caps text-ink-soft">{v.builderStep2}</p>
          <p className="mb-2 text-sm text-ink">{v.q2}</p>
          <div role="radiogroup" aria-label={v.builderStep2} className="grid grid-cols-1 gap-2">
            {(
              [
                ['everyState', v.q2EveryState],
                ['tripToo', v.q2TripToo],
                ['oneLine', v.q2OneLine],
              ] as const
            ).map(([a, text]) => (
              <ChoiceButton
                key={a}
                selected={panel === 'ready' && a === 'oneLine'}
                color={NEW_COLOR}
                text={text}
                onClick={() => answerQ2(a)}
                animate={shake.anim(`q2-${a}`)}
                className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel === 'ready' && a !== 'oneLine' ? 'opacity-40' : ''}`}
              />
            ))}
          </div>
          {panel === 'ready' && <NewCodeChip>~ arrive(): trip.setState(new WaitingForRider())</NewCodeChip>}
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
            <Button variant="primary" onClick={tryIt} data-game="open-branch">
              🏍️ {v.flyIn}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  )

  const pressBtn = lastPress?.btn ?? 'accept'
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
                    {"+ else if (status == '???')"}
                  </code>
                </>
              )}
              {level === 2 && <p className="prose-text text-sm text-ink">{v.l2Summary}</p>}
              {level === 3 && (
                <Recap
                  title={v.recapTitle}
                  items={[
                    { icon: '🧾', text: v.recap1 },
                    { icon: '🚦', text: v.recap2 },
                    { icon: '⏱️', text: v.recap3 },
                  ]}
                />
              )}
            </LevelCompleteCard>
          ) : (
            <motion.div key={`play-${level}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {turnCard}
              {level === 3 && panel && builder}
              {clientNode}
              <Connector label={`trip.${pressBtn}()`} down={Boolean(conn(1))} downPacket={pkt(conn(1))} runKey={player.index} />
              {tripNode}
              {level > 1 && (
                <>
                  <Connector
                    label={`state.${pressBtn}(this)`}
                    down={Boolean(conn(2))}
                    up={Boolean(conn(3))}
                    downPacket={pkt(conn(2))}
                    upPacket={pkt(conn(3))}
                    runKey={player.index}
                  />
                  {statesGrid}
                  {ifaces}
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
