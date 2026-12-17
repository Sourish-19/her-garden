import { useEffect, useRef } from 'react'
import { SECTIONS, TIMELINE, vis, toUnits } from '../letter/letter'
import { useValley, live } from '../store'

/**
 * The letter: words that appear over the garden as she walks.
 * Opacity follows the (smoothed) camera progress every frame, so the text moves with the walk.
 */
export default function Letter() {
  const root = useRef()
  const shade = useRef()
  useEffect(() => {
    const el = root.current
    const secs = [...el.querySelectorAll('.l-sec')].map((s) => ({
      el: s,
      beats: [...s.querySelectorAll('.l-beat')].map((b) => ({ el: b, lines: [...b.querySelectorAll('.l-line')] })),
    }))
    let raf = 0, master = 0, last = -1
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const { started, focus } = useValley.getState()
      // the whole letter fades in after the opening flight and steps aside while she looks at a flower
      master += ((started && !focus ? 1 : 0) - master) * 0.06
      const u = toUnits(live.journey)
      const key = Math.round(u * 2000) + Math.round(master * 500) * 1e7
      if (key === last) return
      last = key
      el.style.opacity = shade.current.style.opacity = master.toFixed(3)
      TIMELINE.secs.forEach((ts, si) => {
        const S = secs[si]
        const sv = vis(ts.in, ts.out, u)
        setStyle(S.el, sv, 14, 4)
        ts.beats.forEach((tb, bi) => {
          const B = S.beats[bi]
          tb.lines.forEach((t, li) => setStyle(B.lines[li], vis(t, tb.out, u), 10, 6))
        })
      })
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <>
    {/* the reel's warm shade behind its titles, so the words read over a bright sky */}
    <div className="letter-shade" ref={shade} aria-hidden="true" />
    <div className="letter" ref={root}>
      {SECTIONS.map((s, si) => (
        <section className="l-sec" key={si} aria-label={s.kicker}>
          <div className="l-kicker">{String(si + 1).padStart(2, '0')} · {s.kicker}</div>
          <h2 className="l-title">{s.title}</h2>
          <div className="l-body">
            {s.beats.map((lines, bi) => (
              <div className="l-beat" key={bi}>
                {lines.map((l, li) =>
                  typeof l === 'string'
                    ? <p className="l-line" key={li}>{l}</p>
                    : <p className="l-line l-sign" key={li}>{l.sign.replace(' <3', '')} <span className="l-heart">&lt;3</span></p>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
    </>
  )
}

/** opacity with a gentle rise and a soft focus pull */
function setStyle(node, v, rise, blur) {
  const k = 1 - v
  node.style.opacity = v.toFixed(3)
  node.style.transform = `translate3d(0, ${(k * rise).toFixed(2)}px, 0)`
  node.style.filter = k > 0.01 ? `blur(${(k * blur).toFixed(2)}px)` : 'none'
  node.style.visibility = v > 0.001 ? 'visible' : 'hidden'
}
