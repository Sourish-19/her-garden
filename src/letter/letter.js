// The letter for Ananya: seven messages that appear as she walks through the garden.
// Each section has a title that stays while its body appears in "beats"; each beat's lines
// reveal one after another, then the beat gives way to the next. The last beat never fades.

export const SECTIONS = [
  {
    kicker: 'A garden for you',
    title: 'These flowers are for you, Ananya.',
    beats: [
      ['Hi, Bangarammmmmmmmmmmmmmmmmmmmmm <3'],
      ['I wish I could bring you flowers every single day, but until I can, here’s a little garden that will always belong to you.'],
      ['Unlike real flowers, these will never wither, never lose their beauty and never fade away.', 'Just like my love for you.'],
    ],
  },
  {
    kicker: 'I’d always choose you',
    title: 'Among a thousand flowers, I’d still pick you.',
    beats: [
      ['No matter how beautiful this garden becomes, it could never compare to the way you look when you smile, the way you blush when I flirt with you, or the happiness you bring into my life simply by being yourself.'],
      ['In every garden, every lifetime and every universe, I’d still choose you, Ananya.', 'Again and again.'],
    ],
  },
  {
    kicker: 'It’s okay to grow slowly',
    title: 'Not every flower blooms at the same time.',
    beats: [
      ['I know you’re worried about your entrance exam, baby. I know how much it means to you and how overwhelming preparing for it can sometimes feel.'],
      ['But look at these flowers.', 'Each one grows at its own pace, and each one is beautiful in its own way.'],
      ['You don’t have to figure everything out today. You don’t have to compare your progress with anyone else’s.'],
      ['Just keep taking those little steps, one day at a time.', 'Trust yourself and the effort you’re putting in.'],
      ['I’m already so incredibly proud of you.'],
    ],
  },
  {
    kicker: 'I’ll always have your back',
    title: 'Even gardens need a little sunshine on cloudy days.',
    beats: [
      ['And whenever your days feel cloudy, let me be a little sunshine in your life.'],
      ['When studying gets exhausting, when you’re feeling overwhelmed or when you simply need someone beside you, remember that you’ve got me.'],
      ['I’ll come near your PG, lift your mood, make you laugh, annoy you with my cheesy pickup lines and take you on little dates whenever we can.'],
      ['When you need space to study, I’ll respect that. When you need encouragement, I’ll be your biggest cheerleader.'],
      ['You focus on building the future you’ve always dreamed of.', 'I’ll be right here, cheering for you through every little step.'],
      ['You’ve got your dreams, Bangaram.', 'And I’ve got your back.'],
    ],
  },
  {
    kicker: 'More than any achievement',
    title: 'My love for you has no conditions.',
    beats: [
      ['Your entrance exam is important, but it will never define your worth.', 'No score, rank or result could ever change how much I love you.'],
      ['I’m proud of you on the days you accomplish everything you planned, and I’m equally proud of you on the days when simply getting through the day takes all your energy.'],
      ['You’re my favourite girl, not because of what you achieve, but because of who you are.'],
      ['So work hard, dream big, take breaks, eat properly and please get enough sleep.'],
      ['Your boyfriend wants to see you succeed, but more importantly, he wants to see you happy.'],
    ],
  },
  {
    kicker: 'Until January 3rd',
    title: 'A little more waiting, a lifetime of loving.',
    beats: [
      ['Just wait a little longer, my pretty girl.', 'January 3rd is getting closer with every passing day.'],
      ['I can’t wait to see that beautiful face again, hold your hand, kiss your forehead, make you blush and hug you so tightly that all these days of missing you finally feel worth it.'],
      ['Until then, whenever you miss me, whenever studying feels overwhelming, or whenever you just need a little reminder of how much you’re loved, come back to this garden.'],
      ['I’ll be waiting for you.', 'And so will these flowers.'],
    ],
  },
  {
    kicker: 'A love that never fades',
    title: 'The garden ends here. My love doesn’t.',
    beats: [
      ['One day, real flowers will wither.', 'Their petals will fall, their colours will fade, and their beauty will become a memory.'],
      ['But these flowers will always be here for you.'],
      ['They won’t wither.', 'They won’t fade.', 'They won’t stop blooming.'],
      ['And neither will my love for you.'],
      ['No matter how many seasons pass, how many difficult days we face or how much time goes by, I want to keep choosing you, supporting you, annoying you and falling in love with you all over again.'],
      ['Now go chase your dreams, Bangaram.', 'Your biggest fan is waiting to see you on January 3rd.'],
      ['I love you endlessly, Ananya.', 'Forever yours,', { sign: 'Sourish <3' }],
    ],
  },
]

// ---------- the timeline, in "units" of scroll (one unit ≈ a few wheel notches) ----------
const F = 0.32       // fade length
const LINE = 0.55    // stagger between lines of one beat
const HOLD = 1.0     // how long a fully revealed beat stays
const TITLE = 0.9    // title alone before its first beat
const GAP = 1.4      // garden with no words between sections

/** items: { sec, beat, line } with in (fade-in start) and out (fade-out start, Infinity = stays) */
export const TIMELINE = (() => {
  const secs = []
  const rests = []
  let u = 0
  SECTIONS.forEach((s, si) => {
    const last = si === SECTIONS.length - 1
    const sec = { in: si === 0 ? -F : u, out: Infinity, beats: [] }
    u = sec.in + F + TITLE
    rests.push(u - TITLE / 2)
    s.beats.forEach((lines, bi) => {
      const finalBeat = last && bi === s.beats.length - 1
      const beat = { lines: lines.map((_, k) => u + k * LINE), out: Infinity }
      const shown = u + (lines.length - 1) * LINE + F
      rests.push(shown + HOLD / 2)
      if (!finalBeat) { beat.out = shown + HOLD; u = beat.out + F + 0.08 }
      else u = shown + HOLD / 2
      sec.beats.push(beat)
    })
    if (!last) { sec.out = sec.beats[sec.beats.length - 1].out; u += GAP }
    secs.push(sec)
  })
  return { secs, rests, total: u }
})()

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** 0..1 visibility of an item at scroll position u */
export function vis(inAt, outAt, u) {
  return sm(inAt, inAt + F, u) * (outAt === Infinity ? 1 : 1 - sm(outAt, outAt + F, u))
}

/** journey (0..1) <-> units */
export const toUnits = (j) => j * TIMELINE.total
/** the nearest resting point (a fully revealed beat) in journey space, or null if far from any */
export function restNear(j) {
  const u = toUnits(j)
  let best = null, bd = 0.75
  for (const r of TIMELINE.rests) { const d = Math.abs(r - u); if (d < bd) { bd = d; best = r } }
  return best === null ? null : best / TIMELINE.total
}

/** wheel/touch amounts are scaled so every unit takes about the same effort */
export const UNITS = TIMELINE.total
