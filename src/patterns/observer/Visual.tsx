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
import type { ObserverContent } from './content.en'

/*
 * "Live score of the Para League final": a 3-level game.
 *   Level 1  no pattern: Match.recordBall() calls ScoreApp, SmsAlert and TvTicker by name. The learner decides what
 *            Match calls or how to change it; a forgotten call shows an old score, a leftover call charges Rahim (`without`)
 *   Level 2  Observer: Match keeps a list of ScoreObservers and notify() fans the score out. The learner picks who
 *            notifies, when to subscribe and how to unsubscribe (`main`)
 *   Level 3  the learner builds PagePoster (2 questions) and subscribes it: 0 lines of Match edited (`with`)
 * Every turn is a step timeline whose steps carry a snapshot of the scene, so the code panel and every node stay in sync.
 */

type Labels = ObserverContent['visual']
type LabelKey = keyof Labels

/* ------------------------------------------------------------------ */
/* The match (made-up league, teams and scores)                        */
/* ------------------------------------------------------------------ */

type Ball = 1 | 2 | 4 | 6 | 'W'
interface Score {
  runs: number
  wkts: number
  balls: number
  last: Ball | null
}
type Obs = 'app' | 'sms' | 'tv' | 'page'
const OBS_ORDER: Obs[] = ['app', 'sms', 'tv', 'page']
const TARGET = 156
const CUP = 10
const SMS_COST = 2

const sc = (runs: number, wkts: number, balls: number): Score => ({ runs, wkts, balls, last: null })
const addBall = (s: Score, b: Ball): Score => ({
  runs: s.runs + (b === 'W' ? 0 : b),
  wkts: s.wkts + (b === 'W' ? 1 : 0),
  balls: s.balls + 1,
  last: b,
})
const same = (a: Score | null | undefined, b: Score) => Boolean(a && a.runs === b.runs && a.wkts === b.wkts && a.balls === b.balls)

type L1Opt = 'callAll' | 'skipTv' | 'editMatch' | 'leaveIt' | 'editAgain' | 'keepOld'
type L2Opt = 'notify' | 'scorer' | 'atOver16' | 'now' | 'never' | 'unsub' | 'nullSms'
type Opt = L1Opt | L2Opt
const OPT_LABEL: Record<Opt, LabelKey> = {
  callAll: 'optCallAll',
  skipTv: 'optSkipTv',
  editMatch: 'optEditMatch',
  leaveIt: 'optLeaveIt',
  editAgain: 'optEditAgain',
  keepOld: 'optKeepOld',
  notify: 'optNotify',
  scorer: 'optScorer',
  atOver16: 'optAtOver16',
  now: 'optNow',
  never: 'optNever',
  unsub: 'optUnsub',
  nullSms: 'optNull',
}

interface Turn {
  situation: LabelKey
  ask?: LabelKey
  choices?: Opt[]
  start: Score
  balls: Ball[]
  /** Who Match calls (level 1) or who is subscribed (levels 2-3) when the turn starts, in list order. */
  subs: Obs[]
  /** Level 1: how many times Match was already edited. */
  edits?: number
  /** Level 1, turn 3: Karim's TV is now a LedTicker. */
  led?: boolean
  /** Cups of cha Karim sells when every screen is right. */
  cups: number
}

const TURNS: Record<Level, Turn[]> = {
  1: [
    { situation: 'sit1-1', ask: 'ask1-1', choices: ['callAll', 'skipTv'], start: sc(83, 2, 83), balls: [4], subs: ['app', 'sms', 'tv'], edits: 0, cups: 6 },
    { situation: 'sit1-2', ask: 'ask1-2', choices: ['leaveIt', 'editMatch'], start: sc(87, 2, 84), balls: [1], subs: ['app', 'sms', 'tv'], edits: 0, cups: 5 },
    { situation: 'sit1-3', ask: 'ask1-3', choices: ['keepOld', 'editAgain'], start: sc(88, 2, 85), balls: ['W'], subs: ['app', 'tv'], edits: 1, led: true, cups: 8 },
  ],
  2: [
    { situation: 'sit2-1', ask: 'ask2-1', choices: ['scorer', 'notify'], start: sc(88, 3, 86), balls: [6], subs: ['app', 'tv'], cups: 7 },
    { situation: 'sit2-2', ask: 'ask2-2', choices: ['now', 'atOver16', 'never'], start: sc(95, 3, 89), balls: [1, 4], subs: ['app', 'tv'], cups: 9 },
    { situation: 'sit2-3', ask: 'ask2-3', choices: ['nullSms', 'unsub'], start: sc(100, 3, 91), balls: [2], subs: ['app', 'tv', 'sms'], cups: 6 },
  ],
  3: [
    { situation: 'sit3-1', start: sc(128, 5, 104), balls: ['W'], subs: ['app', 'tv'], cups: 8 },
    { situation: 'sit3-2', start: sc(140, 6, 112), balls: [1], subs: ['app', 'tv', 'page'], cups: 6 },
    { situation: 'sit3-3', start: sc(150, 6, 119), balls: [6], subs: ['app', 'tv', 'page'], cups: 12 },
  ],
}
/** Level 1, turn 1 is a guided tutorial: the right choice is pre-selected. */
const TUTORIAL_PICK: Opt = 'callAll'
const LEVEL_ICON: Record<Level, string> = { 1: '📞', 2: '📡', 3: '📣' }

const FAIL_COLOR = '#B91C1C'
const FEED_COLOR = '#0E7490'
const NEW_COLOR = '#C2410C'
const OK_COLOR = '#0b6b4f'
const BALL_COLOR = '#7C3AED'
const SMS_COLOR = '#B45309'

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

type Kind = 'ball' | 'score' | 'notify' | 'update' | 'skip' | 'edit' | 'subscribe' | 'unsubscribe' | 'null' | 'react' | 'end'
type NodeId = 'client' | 'match' | Obs
type Fail = 'tv' | 'led' | 'charged' | 'early' | 'missed' | null

interface Conn {
  n: 1 | 2
  text: string
  color: string
}
interface Say {
  text: string
  tone: 'in' | 'bad'
}
interface Snap {
  score: Score
  subs: Obs[]
  /** What each screen shows right now (null: nothing yet). */
  shown: Partial<Record<Obs, Score | null>>
  /** ৳ Rahim paid for SMS in this turn. */
  bill: number
  unwanted: boolean
  edits: number
  led: boolean
  /** Level 1, turn 3: Match was edited to call led.flash(). */
  ledCall: boolean
  ledBroken: boolean
  /** Level 2: Rahim's own variable was set to null, but Match still holds the SmsAlert. */
  nulled: boolean
  /** Level 3: the page's last post, or 'skip'. */
  post: { kind: 'six' | 'wicket' | 'win'; score: Score } | 'skip' | null
  fail: Fail
}
interface GameStep extends PlayerStep {
  kind: Kind
  caption: string
  cv: Record<string, string>
  node: NodeId
  conns: Conn[]
  say: Say[]
  ball?: Ball
  snap: Snap
}

function initSnap(level: Level, turnIdx: number): Snap {
  const turn = TURNS[level][turnIdx]
  const shown: Snap['shown'] = {}
  for (const o of turn.subs) shown[o] = turn.start
  return {
    score: turn.start,
    subs: turn.subs,
    shown,
    bill: 0,
    unwanted: false,
    edits: turn.edits ?? 0,
    led: Boolean(turn.led),
    ledCall: false,
    ledBroken: false,
    nulled: false,
    post: null,
    fail: null,
  }
}

const DURATION: Partial<Record<Kind, number>> = {
  ball: 1300,
  score: 1400,
  notify: 1500,
  update: 1300,
  skip: 1900,
  edit: 2200,
  subscribe: 1700,
  unsubscribe: 1700,
  null: 2100,
  react: 2100,
  end: 1800,
}

/** Builds a turn's timeline. `add` applies a change to the scene, then records a step. */
function buildSteps(level: Level, turnIdx: number, pick: Opt | null, v: Labels, lang: Lang): GameStep[] {
  const turn = TURNS[level][turnIdx]
  if (level < 3 && !pick) return []
  const out: GameStep[] = []
  let s = initSnap(level, turnIdx)
  const num = (n: number) => formatNumber(n, lang)
  const t = texts(v, lang)

  const add = (
    kind: Kind,
    node: NodeId,
    codeStep: string,
    opts: { caption?: string; cv?: Record<string, string>; conns?: Conn[]; say?: Say[]; ball?: Ball; change?: (x: Snap) => Snap } = {},
  ) => {
    if (opts.change) s = opts.change(s)
    out.push({
      id: `${kind}-${out.length}`,
      codeStep,
      duration: DURATION[kind] ?? 1300,
      kind,
      caption: opts.caption ?? kind,
      cv: {
        score: t.score(s.score),
        old: t.score(turn.start),
        sms: t.sms(s.score),
        bill: formatTaka(s.bill, lang),
        lastName: s.score.last === null ? '' : v[`ball${s.score.last}` as LabelKey],
        ...(opts.cv ?? {}),
      },
      node,
      conns: opts.conns ?? [],
      say: opts.say ?? [],
      ball: opts.ball,
      snap: s,
    })
  }
  const l1 = level === 1
  const l3 = level === 3
  const show = (o: Obs) => (x: Snap): Snap => ({ ...x, shown: { ...x.shown, [o]: x.score } })

  /* ---------------- one ball: record it, update the score ---------------- */
  const recordBall = (b: Ball, codeBall: string, codeScore: string) => {
    add('ball', 'client', codeBall, {
      caption: l1 ? 'l1-ball' : 'ball',
      cv: { ball: v[`ball${b}` as LabelKey] },
      ball: b,
      conns: [{ n: 1, text: b === 'W' ? 'recordBall(0, true)' : `recordBall(${b})`, color: BALL_COLOR }],
    })
    add('score', 'match', codeScore, {
      caption: l1 ? 'l1-score' : 'score',
      change: (x) => ({ ...x, score: addBall(x.score, b) }),
    })
  }

  /* ---------------- endings ---------------- */
  const react = () => {
    const f = s.fail
    if (!f) return
    const node: NodeId = f === 'tv' || f === 'led' ? 'tv' : 'sms'
    const say: Say[] =
      f === 'tv'
        ? [
            { text: fill(v.reactTv1, { score: t.score(s.score) }), tone: 'bad' },
            { text: fill(v.reactTv2, { old: t.score(turn.start) }), tone: 'in' },
          ]
        : f === 'led'
          ? [{ text: v.reactLed, tone: 'bad' }]
          : f === 'charged'
            ? [{ text: fill(v.reactCharged, { amount: formatTaka(s.bill, lang) }), tone: 'bad' }]
            : f === 'early'
              ? [{ text: v.reactEarly, tone: 'bad' }]
              : [{ text: v.reactMissed, tone: 'bad' }]
    add('react', node, l1 ? 'l1-call' : 'end', {
      caption: f === 'tv' ? 'react-tv' : f === 'led' ? 'react-led' : f === 'missed' ? 'react-missed' : f === 'early' ? 'react-early' : 'react-charged',
      say,
    })
  }
  const end = (codeStep: string, okCaption: string, failCaption: string) => {
    const ok = !s.fail
    const node: NodeId = ok || s.fail === 'tv' || s.fail === 'led' ? 'tv' : 'sms'
    add('end', node, codeStep, {
      caption: ok ? okCaption : failCaption,
      cv: { cups: num(turn.cups), coins: formatTaka(turn.cups * CUP, lang) },
      say: ok ? [{ text: v.reactOk, tone: 'in' }] : [],
    })
  }

  /* ---------------- level 1: hard-coded calls ---------------- */
  if (l1) {
    const o = pick as L1Opt
    const call = (who: Obs, opts: { unwanted?: boolean } = {}) => {
      if (who === 'app') add('update', 'app', 'l1-app', { caption: 'l1-app', conns: [{ n: 2, text: 'app.show(s)', color: FEED_COLOR }], change: show('app') })
      if (who === 'sms')
        add('update', 'sms', 'l1-sms', {
          caption: opts.unwanted ? 'l1-sms-unwanted' : 'l1-sms',
          conns: [{ n: 2, text: 'sms.send(s)', color: opts.unwanted ? FAIL_COLOR : SMS_COLOR }],
          change: (x) => ({ ...show('sms')(x), bill: x.bill + SMS_COST, unwanted: x.unwanted || Boolean(opts.unwanted) }),
        })
      if (who === 'tv')
        add('update', 'tv', 'l1-tv', {
          caption: s.ledCall ? 'l1-led' : 'l1-tv',
          conns: [{ n: 2, text: s.ledCall ? 'led.flash(s)' : 'tv.scroll(s)', color: FEED_COLOR }],
          change: show('tv'),
        })
    }
    const edit = (caption: string, codeStep: string, change: (x: Snap) => Snap) =>
      add('edit', 'match', codeStep, { caption, change: (x) => ({ ...change(x), edits: x.edits + 1 }) })

    if (turnIdx === 0) {
      recordBall(4, 'l1-call', 'l1-score')
      call('app')
      call('sms')
      if (o === 'callAll') call('tv')
      else add('skip', 'tv', 'l1-tv', { caption: 'l1-skip-tv', change: (x) => ({ ...x, fail: 'tv' }) })
    } else if (turnIdx === 1) {
      if (o === 'editMatch') edit('l1-edit-sms', 'l1-sms', (x) => ({ ...x, subs: x.subs.filter((w) => w !== 'sms'), shown: { ...x.shown, sms: null } }))
      recordBall(1, 'l1-call', 'l1-score')
      call('app')
      if (o === 'leaveIt') {
        call('sms', { unwanted: true })
        s = { ...s, fail: 'charged' }
      }
      call('tv')
    } else {
      if (o === 'editAgain') edit('l1-edit-led', 'l1-fields', (x) => ({ ...x, ledCall: true }))
      recordBall('W', 'l1-call', 'l1-score')
      call('app')
      if (o === 'editAgain') call('tv')
      else
        add('skip', 'tv', 'l1-tv', {
          caption: 'l1-led-broken',
          conns: [{ n: 2, text: 'tv.scroll(s) ✗', color: FAIL_COLOR }],
          change: (x) => ({ ...x, ledBroken: true, fail: 'led' }),
        })
    }
    react()
    end('l1-call', `l1-ok-${turnIdx + 1}`, `l1-fail-${o}`)
    return out
  }

  /* ---------------- levels 2-3: Observer ---------------- */
  const code = (l2: string) => {
    if (!l3) return l2
    if (l2 === 'ball' || l2 === 'end') return 'w-ball'
    if (l2 === 'score' || l2 === 'notify') return 'w-match'
    if (l2 === 'subscribe') return 'w-subscribe'
    return 'w-update'
  }
  const update = (who: Obs, unwanted: boolean) => {
    if (who === 'page') {
      const last = s.score.last
      const posts = last === 6 || last === 'W'
      const kind = last === 'W' ? 'wicket' : s.score.runs >= TARGET ? 'win' : 'six'
      const postText = kind === 'win' ? v.postWin : fill(kind === 'wicket' ? v.postWicket : v.postSix, { score: t.short(s.score) })
      add('update', 'page', posts ? 'w-post' : 'w-skip', {
        caption: posts ? 'page-post' : 'page-skip',
        cv: { post: postText },
        change: (x) => ({ ...show('page')(x), post: posts ? { kind, score: x.score } : 'skip' }),
      })
      return
    }
    add('update', who, code(`update-${who}`), {
      caption: who === 'sms' && unwanted ? 'update-sms-unwanted' : `update-${who}`,
      change: (x) => (who === 'sms' ? { ...show('sms')(x), bill: x.bill + SMS_COST, unwanted: x.unwanted || unwanted } : show(who)(x)),
    })
  }
  /** recordBall() → score → notify() → update() on every subscriber, in list order. */
  const fanOut = (b: Ball, unwantedSms = false) => {
    recordBall(b, code('ball'), code('score'))
    add('notify', 'match', code('notify'), {
      caption: 'notify',
      conns: [{ n: 2, text: `update(${t.short(s.score)})`, color: FEED_COLOR }],
    })
    for (const who of s.subs) update(who, unwantedSms)
  }
  const subscribe = (who: Obs, caption: string) =>
    add('subscribe', 'match', code('subscribe'), {
      caption,
      conns: [{ n: 1, text: `subscribe(${who})`, color: OK_COLOR }],
      change: (x) => ({ ...x, subs: [...x.subs, who] }),
    })

  if (level === 2) {
    const o = pick as L2Opt
    if (turnIdx === 0) {
      if (o === 'notify') fanOut(6)
      else {
        recordBall(6, 'ball', 'score')
        add('skip', 'match', 'score', { caption: 'no-notify' })
        add('update', 'app', 'update-app', {
          caption: 'scorer-app',
          conns: [{ n: 2, text: 'app.update(s)', color: FAIL_COLOR }],
          change: show('app'),
        })
        add('skip', 'tv', 'update-tv', { caption: 'scorer-forgot-tv', change: (x) => ({ ...x, fail: 'tv' }) })
      }
    } else if (turnIdx === 1) {
      if (o === 'atOver16') {
        fanOut(1)
        subscribe('sms', 'subscribe')
        fanOut(4)
      } else if (o === 'now') {
        subscribe('sms', 'subscribe-early')
        fanOut(1, true)
        s = { ...s, fail: 'early' }
        fanOut(4)
      } else {
        fanOut(1)
        fanOut(4)
        s = { ...s, fail: 'missed' }
      }
    } else if (o === 'unsub') {
      add('unsubscribe', 'match', 'unsubscribe', {
        caption: 'unsubscribe',
        conns: [{ n: 1, text: 'unsubscribe(sms)', color: OK_COLOR }],
        change: (x) => ({ ...x, subs: x.subs.filter((w) => w !== 'sms') }),
      })
      fanOut(2)
    } else {
      add('null', 'match', 'list', { caption: 'null-sms', conns: [{ n: 1, text: 'sms = null', color: FAIL_COLOR }], change: (x) => ({ ...x, nulled: true }) })
      fanOut(2, true)
      s = { ...s, fail: 'charged' }
    }
    react()
    end('end', `l2-ok-${turnIdx + 1}`, `l2-fail-${o}`)
    return out
  }

  /* ---------------- level 3: the page subscribes ---------------- */
  if (turnIdx === 0) subscribe('page', 'w-subscribe')
  fanOut(turn.balls[0])
  end('w-ball', `l3-done-${turnIdx + 1}`, `l3-done-${turnIdx + 1}`)
  return out
}

/** Score strings in the current language (Bangla digits in বাংলা). */
function texts(v: Labels, lang: Lang) {
  const num = (n: number) => formatNumber(n, lang)
  const overs = (balls: number) => `${num(Math.floor(balls / 6))}.${num(balls % 6)}`
  const sym = (b: Ball | null) => (b === null ? '' : b === 'W' ? 'W' : num(b))
  return {
    overs,
    sym,
    short: (x: Score) => `${num(x.runs)}/${num(x.wkts)}`,
    score: (x: Score) => `${v.teamShort} ${num(x.runs)}/${num(x.wkts)} (${overs(x.balls)})`,
    sms: (x: Score) => `${sym(x.last)}! ${v.teamShort} ${num(x.runs)}/${num(x.wkts)}`,
  }
}

/* ------------------------------------------------------------------ */
/* Visual                                                              */
/* ------------------------------------------------------------------ */

export default function ObserverVisual({ content, lang, onCodeStep, onCodeView }: VisualProps<ObserverContent>) {
  const v = content.visual
  const captions: Record<string, string> = content.steps
  const label = (key: LabelKey) => v[key]
  const money = (n: number) => formatTaka(n, lang)
  const num = (n: number) => formatNumber(n, lang)
  const t = texts(v, lang)

  const { progress, addCoins, completeLevel, reset: resetProgress } = useGameProgress('dpp-observer-game')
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
  const pendingCoins = outcome === 'ok' ? turn.cups * CUP : 0
  const accent = level === 1 ? FAIL_COLOR : level === 3 ? NEW_COLOR : FEED_COLOR

  /* ---------------- code panel sync ---------------- */

  const view: CodeView = level === 1 ? 'without' : level === 2 ? 'main' : 'with'
  useEffect(() => {
    onCodeView?.(view)
  }, [view, onCodeView])
  useEffect(() => () => onCodeView?.('main'), [onCodeView])

  let idleCode: string | null
  if (levelDone) idleCode = null
  else if (level === 1)
    idleCode = turnIdx === 0 ? (pick === 'skipTv' ? 'l1-tv' : 'l1-call') : turnIdx === 1 ? 'l1-sms' : pick === 'keepOld' ? 'l1-tv' : 'l1-fields'
  else if (level === 2)
    idleCode =
      turnIdx === 0
        ? pick === 'scorer'
          ? 'update-app'
          : 'notify'
        : turnIdx === 1
          ? pick === 'never'
            ? 'ball'
            : 'subscribe'
          : pick === 'nullSms'
            ? 'list'
            : 'unsubscribe'
  else idleCode = panel === 'q1' ? 'build-iface' : panel === 'q2' ? 'build-same' : turnIdx === 0 ? 'w-subscribe' : 'w-ball'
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

  const answerQ1 = (a: 'observer' | 'extend' | 'own') => {
    if (panel !== 'q1') return
    if (a === 'observer') {
      setHint(null)
      setPanel('q2')
      return
    }
    shake.bump(`q1-${a}`)
    setMistakes((m) => m + 1)
    setHint({ key: `wrong-q1-${a}` })
  }

  const answerQ2 = (a: 'nothing' | 'addCall' | 'addList') => {
    if (panel !== 'q2') return
    if (a === 'nothing') {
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
  const late = kind === 'skip' || kind === 'react' || kind === 'end'
  const obsList: Obs[] = level === 3 ? OBS_ORDER : OBS_ORDER.filter((o) => o !== 'page')
  /** Level 1: Match calls it by name · levels 2-3: it is in Match's list. */
  const listed = (o: Obs) => (o === 'page' ? built && snap.subs.includes(o) : snap.subs.includes(o))

  /** Speech bubbles popping up inside a node. */
  const bubbles = (n: NodeId) => (
    <AnimatePresence mode="popLayout" initial={false}>
      {sayAt(n).map((m, i) => (
        <motion.p
          key={`${player.index}-${i}`}
          initial={{ opacity: 0, y: 8, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, delay: i * 0.25 }}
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
        <p id="ob-pick-label" className="mt-3 mb-1.5 label-caps text-ink-soft">
          {turn.ask ? label(turn.ask) : ''}
        </p>
        <div role="radiogroup" aria-labelledby="ob-pick-label" className="grid grid-cols-1 gap-1.5">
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
        <p className="label-caps text-cream/80">🏏 {v.situationLabel}</p>
        <p className="mt-0.5 text-sm leading-snug font-semibold">{label(turn.situation)}</p>
      </div>
      {level < 3 ? choices : null}
    </div>
  )

  /* The client: Nusrat's scoring pad. */
  const BALLS: Ball[] = [1, 2, 4, 6, 'W']
  const clientNode = (
    <Node role={v.clientRole} title="Scorer" active={active('client')} accent={accent} mono>
      <p className="-mt-1 mb-2 truncate text-[11px] text-ink-soft">📋 {v.clientWho}</p>
      <div className="grid grid-cols-5 gap-1.5">
        {BALLS.map((b) => {
          const on = kind === 'ball' && step?.ball === b
          return (
            <motion.span
              key={String(b)}
              animate={on ? { scale: [1, 0.85, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.45 }}
              className={`grid h-8 place-items-center rounded-lg border-2 border-edge text-sm font-extrabold tabular-nums ${
                on ? (b === 'W' ? 'bg-chili text-cream shadow-hard-sm' : 'bg-mustard text-on-accent shadow-hard-sm') : 'bg-paper text-ink'
              }`}
            >
              {t.sym(b)}
            </motion.span>
          )
        })}
      </div>
    </Node>
  )

  /* The subject: the scoreboard plus who it tells. */
  const scoreFlash = kind === 'score'
  const chip = (o: Obs, struck = false) => {
    const names: Record<Obs, string> = { app: 'app', sms: 'sms', tv: snap.ledCall ? 'led' : 'tv', page: 'page' }
    return (
      <motion.code
        key={o}
        layout
        lang="en"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.35 }}
        className={`rounded border-2 px-1.5 font-mono text-[11px] font-bold ${
          struck
            ? 'border-chili text-chili line-through'
            : o === 'page'
              ? 'border-edge bg-mustard text-on-accent'
              : o === 'sms' && snap.nulled
                ? 'border-chili bg-chili/10 text-chili'
                : 'border-edge/50 bg-paper text-ink'
        }`}
      >
        {level === 1 ? `${names[o]}.${o === 'app' ? 'show' : o === 'sms' ? 'send' : snap.ledCall ? 'flash' : 'scroll'}(s)` : names[o]}
      </motion.code>
    )
  }
  const matchNode = (
    <Node
      role={level === 1 ? v.noPatternRole : v.subjectRole}
      title="Match"
      active={active('match')}
      accent={kind === 'null' || (kind === 'skip' && step?.node === 'match') ? FAIL_COLOR : accent}
      mono
    >
      <motion.div
        key={`${snap.score.runs}-${snap.score.wkts}-${snap.score.balls}`}
        initial={scoreFlash ? { backgroundColor: 'rgba(234,179,8,0.55)' } : false}
        animate={{ backgroundColor: 'rgba(234,179,8,0)' }}
        transition={{ duration: 1.2 }}
        className="rounded-lg border-2 border-edge px-2 py-1.5"
      >
        <div className="flex items-baseline gap-2">
          <p className="min-w-0 flex-1 truncate text-xs font-bold text-ink">{v.teamLong}</p>
          <p className="shrink-0 font-display text-xl leading-none font-extrabold text-ink tabular-nums">{t.short(snap.score)}</p>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
          <span className="tabular-nums">
            {t.overs(snap.score.balls)} {v.oversShort}
          </span>
          <span>{fill(v.target, { n: num(TARGET) })}</span>
          <span className="truncate">{v.versus}</span>
          {snap.score.last !== null && (
            <span
              className={`ml-auto rounded border-2 border-edge px-1.5 font-bold ${snap.score.last === 'W' ? 'bg-chili text-cream' : 'bg-mustard text-on-accent'}`}
            >
              {t.sym(snap.score.last)}
            </span>
          )}
        </div>
      </motion.div>
      <p className="mt-2 mb-1 label-caps text-ink-soft">{level === 1 ? v.hardCalls : `${v.observersLabel}:`}</p>
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {level === 1
            ? (['app', 'sms', 'tv'] as Obs[]).map((o) => (snap.subs.includes(o) ? chip(o) : null))
            : snap.subs.filter(listed).map((o) => chip(o))}
        </AnimatePresence>
        {snap.subs.filter(listed).length === 0 && <span className="text-xs text-ink-soft">{v.emptyList}</span>}
      </div>
      {level === 1 && (
        <motion.p
          key={snap.edits}
          initial={kind === 'edit' ? { scale: 1.3 } : false}
          animate={{ scale: 1 }}
          className={`mt-2 inline-block rounded border-2 px-1.5 text-[11px] font-bold ${
            snap.edits ? 'border-chili bg-chili/10 text-chili' : 'border-edge/40 text-ink-soft'
          }`}
        >
          ✏️ {fill(v.edited, { n: num(snap.edits) })}
        </motion.p>
      )}
      {snap.nulled && (
        <motion.p
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-2 rounded-md border-2 border-chili bg-chili/10 px-2 py-0.5 text-[11px] font-bold text-chili"
        >
          🔗 {v.nulledTag}
        </motion.p>
      )}
    </Node>
  )

  /* The observers: each screen shows what it last heard. */
  const incoming = (o: Obs) => {
    if (step?.node !== o || kind !== 'update') return null
    const c = step.conns.find((x) => x.n === 2)
    return (
      <motion.div
        key={`pk-${player.index}`}
        initial={{ y: -36, opacity: 0, scale: 0.8 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="mb-1.5"
      >
        <Packet color={c?.color ?? (o === 'sms' ? SMS_COLOR : FEED_COLOR)}>
          📨 <span lang="en">{level === 1 ? (c?.text ?? '') : `update(${t.short(snap.score)})`}</span>
        </Packet>
      </motion.div>
    )
  }
  const screenBox = (o: Obs, children: ReactNode) => {
    const shown = snap.shown[o]
    const stale = late && listed(o) && !same(shown, snap.score)
    const changedNow = step?.node === o && kind === 'update'
    return (
      <motion.div
        key={`${o}-${shown ? `${shown.runs}-${shown.wkts}-${shown.balls}` : 'none'}-${String(snap.ledBroken)}`}
        initial={changedNow ? { scale: 0.92 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        className={`relative rounded-lg border-2 px-2 py-1.5 ${stale ? 'border-chili' : 'border-edge'}`}
      >
        {children}
        {stale && (
          <span className="absolute -top-2.5 right-1 rounded border-2 border-chili bg-card px-1 text-[10px] font-bold text-chili">⚠ {v.stale}</span>
        )}
      </motion.div>
    )
  }
  const offTag = (o: Obs) => {
    if (listed(o)) return null
    const text = o === 'page' && !built ? v.notBuilt : level === 1 ? v.removedCall : v.notSubscribed
    return <p className="mt-1.5 inline-block rounded border-2 border-dashed border-edge/50 px-1.5 text-[10px] font-bold text-ink-soft">⊘ {text}</p>
  }
  const obsNode = (o: Obs) => {
    const shown = snap.shown[o]
    const role = level === 1 ? v.displayRole : v.observerRole
    const titles: Record<Obs, string> = { app: 'ScoreApp', sms: 'SmsAlert', tv: snap.led ? v.ledTitle : 'TvTicker', page: 'PagePoster' }
    const who: Record<Obs, string> = { app: v.appWho, sms: v.smsWho, tv: snap.led ? v.ledNote : v.tvWho, page: v.pageWho }
    const icon: Record<Obs, string> = { app: '📱', sms: '✉️', tv: '📺', page: '📣' }
    const failHere = (o === 'tv' && (snap.fail === 'tv' || snap.fail === 'led') && late) || (o === 'sms' && snap.unwanted)
    let body: ReactNode
    if (o === 'app') {
      body = screenBox(
        o,
        <p className="text-sm leading-snug font-extrabold break-words text-ink tabular-nums">{shown ? t.score(shown) : '—'}</p>,
      )
    } else if (o === 'sms') {
      body = (
        <>
          {screenBox(
            o,
            <p className="text-xs leading-snug font-semibold break-words text-ink">{shown && shown.last !== null ? `💬 ${t.sms(shown)}` : v.smsNone}</p>,
          )}
          {snap.bill > 0 && (
            <p className={`mt-1 text-[11px] font-bold ${snap.unwanted ? 'text-chili' : 'text-ink-soft'}`}>
              💸 {fill(v.smsBill, { amount: money(snap.bill) })}
              {snap.unwanted ? ` · ${v.smsUnwanted}` : ''}
            </p>
          )}
        </>
      )
    } else if (o === 'tv') {
      body = screenBox(
        o,
        <div className="overflow-hidden rounded bg-code px-1.5 py-1">
          {snap.ledBroken ? (
            <p className="font-mono text-[11px] leading-snug font-bold break-words text-chili">▯ {v.ledBlank}</p>
          ) : (
            <motion.p
              key={shown ? `${shown.runs}-${shown.balls}` : 'none'}
              initial={{ x: '60%' }}
              animate={{ x: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`font-mono text-xs leading-snug font-bold break-words ${snap.led ? 'text-[#7ee2a8]' : 'text-[#facc15]'}`}
            >
              {shown ? `${v.teamShort.toUpperCase()} ${t.short(shown)} · ${t.overs(shown.balls)} ${v.oversShort.toUpperCase()}` : '—'}
            </motion.p>
          )}
        </div>,
      )
    } else {
      const p = snap.post
      body = screenBox(
        o,
        p === null ? (
          <p className="text-xs text-ink-soft">{v.pageNone}</p>
        ) : p === 'skip' ? (
          <p className="text-xs font-semibold text-ink-soft">⏭ {v.pageSkip}</p>
        ) : (
          <p className="text-xs font-bold break-words text-ink">
            {p.kind === 'win' ? v.postWin : fill(p.kind === 'wicket' ? v.postWicket : v.postSix, { score: t.score(p.score) })}
          </p>
        ),
      )
    }
    return (
      <motion.div
        key={o}
        layout
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`min-w-0 ${o === 'tv' && level < 3 ? 'sm:col-span-2' : ''}`}
      >
        <Node
          role={o === 'page' && built ? `${role} · ${v.newTag}` : role}
          title={titles[o]}
          active={active(o)}
          accent={failHere ? FAIL_COLOR : o === 'page' ? NEW_COLOR : accent}
          mono
          className={`h-full !p-2.5 ${listed(o) ? '' : 'opacity-60'}`}
        >
          <p className="-mt-1.5 mb-1.5 text-[11px] leading-snug break-words text-ink-soft">
            <span aria-hidden="true">{icon[o]}</span> {who[o]}
          </p>
          {incoming(o)}
          {body}
          {offTag(o)}
          {bubbles(o)}
        </Node>
      </motion.div>
    )
  }
  const observersGrid = (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{obsList.map((o) => obsNode(o))}</div>
  )

  /* Levels 2-3: the two interfaces. */
  const ifaces = (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Node role={v.subjectIfaceRole} title="ScoreFeed" active={false} accent={FEED_COLOR} mono className="!bg-paper !p-2.5">
        <p lang="en" className="-mt-1.5 font-mono text-[11px] text-ink-soft">
          {v.subjectIfaceNote}
        </p>
      </Node>
      <Node role={v.observerIfaceRole} title="ScoreObserver" active={false} accent={FEED_COLOR} mono className="!bg-paper !p-2.5">
        <p className="-mt-1.5 text-[11px] text-ink-soft">{v.observerIfaceNote}</p>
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
            {willSucceed ? '☕' : fail === 'tv' ? '📺' : fail === 'led' ? '▯' : fail === 'missed' ? '😢' : '💸'}
          </motion.span>
          {willSucceed
            ? fill(v.resultOk, { cups: num(turn.cups), coins: money(pendingCoins) })
            : fail === 'tv'
              ? v.resultTv
              : fail === 'led'
                ? v.resultLed
                : fail === 'missed'
                  ? v.resultMissed
                  : v.resultCharged}
        </motion.div>
      )}
    </AnimatePresence>
  )

  const conn = (n: 1 | 2) => step?.conns.find((c) => c.n === n)
  const pkt = (c: Conn | undefined): ReactNode => (c ? <Packet color={c.color}>{c.text}</Packet> : null)

  /* L3 builder. */
  const builder = (
    <div className="mb-3 flex flex-col gap-3 rounded-lg border-2 border-dashed p-3" style={{ borderColor: NEW_COLOR }}>
      <p className="font-display font-bold text-ink">📣 {v.builderTitle}</p>
      <div>
        <p className="label-caps text-ink-soft">{v.builderStep1}</p>
        <p className="mb-2 text-sm text-ink">{v.q1}</p>
        <div role="radiogroup" aria-label={v.builderStep1} className="grid grid-cols-1 gap-2">
          {(
            [
              ['extend', v.q1Extend],
              ['observer', v.q1Observer],
              ['own', v.q1Own],
            ] as const
          ).map(([a, text]) => (
            <ChoiceButton
              key={a}
              selected={panel !== 'q1' && a === 'observer'}
              color={NEW_COLOR}
              text={text}
              onClick={() => answerQ1(a)}
              animate={shake.anim(`q1-${a}`)}
              className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel !== 'q1' && a !== 'observer' ? 'opacity-40' : ''}`}
            />
          ))}
        </div>
        {panel !== 'q1' && <NewCodeChip>+ class PagePoster implements ScoreObserver</NewCodeChip>}
      </div>

      {panel !== 'q1' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="label-caps text-ink-soft">{v.builderStep2}</p>
          <p className="mb-2 text-sm text-ink">{v.q2}</p>
          <div role="radiogroup" aria-label={v.builderStep2} className="grid grid-cols-1 gap-2">
            {(
              [
                ['addCall', v.q2AddCall],
                ['addList', v.q2AddList],
                ['nothing', v.q2Nothing],
              ] as const
            ).map(([a, text]) => (
              <ChoiceButton
                key={a}
                selected={panel === 'ready' && a === 'nothing'}
                color={NEW_COLOR}
                text={text}
                onClick={() => answerQ2(a)}
                animate={shake.anim(`q2-${a}`)}
                className={`[&>span:last-child]:whitespace-normal [&>span:last-child]:break-words ${panel === 'ready' && a !== 'nothing' ? 'opacity-40' : ''}`}
              />
            ))}
          </div>
          {panel === 'ready' && <NewCodeChip>match.subscribe(page)</NewCodeChip>}
        </motion.div>
      )}

      {panel === 'ready' && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-2 border-edge bg-mustard px-2 py-0.5 text-xs font-bold text-on-accent">+ {v.editsLine}</span>
            <span className="rounded-full border-2 border-bottle bg-bottle/10 px-2 py-0.5 text-xs font-bold text-bottle dark:border-jade dark:text-jade">
              ✓ {v.zeroEdits}
            </span>
          </div>
          <div className="flex justify-end">
            <Button variant="primary" onClick={tryIt} data-game="open-branch">
              📣 {v.flyIn}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  )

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
                    {'+ this.page.???(s) // Match again?'}
                  </code>
                </>
              )}
              {level === 2 && <p className="prose-text text-sm text-ink">{v.l2Summary}</p>}
              {level === 3 && (
                <Recap
                  title={v.recapTitle}
                  items={[
                    { icon: '📞', text: v.recap1 },
                    { icon: '📡', text: v.recap2 },
                    { icon: '📣', text: v.recap3 },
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
                label={level === 1 ? 'match.recordBall(…)' : 'recordBall · subscribe'}
                down={Boolean(conn(1))}
                downPacket={pkt(conn(1))}
                runKey={player.index}
              />
              {matchNode}
              <Connector
                label={level === 1 ? 'show · send · scroll' : 'notify() → update(s)'}
                down={Boolean(conn(2))}
                downPacket={pkt(conn(2))}
                runKey={player.index}
              />
              {observersGrid}
              {level > 1 && ifaces}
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
