import { useEffect, useRef, useState } from 'react'
import { clamp, sceneState, type Stage } from './scene-state'
import { EMAIL, GITHUB, projects, skills } from './data'
import Scene from './three/Scene'

function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])
}

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3 fill-none stroke-current stroke-[1.6]">
      <path d="M3.5 12.5 12.5 3.5M6 3.5h6.5V10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function App() {
  useReveal()

  const heroRef = useRef<HTMLElement>(null)
  const workRef = useRef<HTMLElement>(null)
  const aboutRef = useRef<HTMLElement>(null)
  const contactRef = useRef<HTMLElement>(null)

  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sceneState.reduced = reduced

    let frame = 0
    const update = () => {
      frame = 0
      const hero = heroRef.current
      const work = workRef.current
      const about = aboutRef.current
      const contact = contactRef.current
      if (!hero || !work || !about || !contact) return

      const vh = window.innerHeight
      const y = window.scrollY
      const mid = y + vh * 0.5

      const heroTop = hero.offsetTop
      const workTop = work.offsetTop
      const aboutTop = about.offsetTop
      const aboutBottom = aboutTop + about.offsetHeight

      sceneState.hero = clamp((y - heroTop) / Math.max(hero.offsetHeight, 1))
      sceneState.about = clamp((mid - aboutTop) / Math.max(aboutBottom - aboutTop, 1))
      sceneState.contact = clamp((mid - contact.offsetTop) / Math.max(vh, 1))

      const stage: Stage =
        mid >= contact.offsetTop ? 'contact' : mid >= aboutTop ? 'about' : mid >= workTop ? 'work' : 'hero'
      sceneState.stage = stage

      const chapters = Array.from(work.querySelectorAll<HTMLElement>('[data-chapter]'))
      const tops = chapters.map((el) => el.getBoundingClientRect().top + y)
      let next = 0
      tops.forEach((top, i) => {
        if (top <= mid) next = i
      })
      const start = tops[next]
      const end = tops[next + 1] ?? start + chapters[next].offsetHeight
      const frac = clamp((mid - start) / Math.max(end - start, 1))
      sceneState.work = clamp((next + (frac - 0.5)) / 3)
      setActive(next)
      setProgress(clamp(y / Math.max(document.body.scrollHeight - vh, 1)))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onPointer = (e: PointerEvent) => {
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointer)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <Scene />
      </div>
      <div className="film" aria-hidden="true" />

      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-cream focus:px-5 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to work
      </a>

      <header className="fixed inset-x-0 top-0 z-30">
        <div className="border-b border-line/70 bg-ink/45 backdrop-blur-md">
          <div className="wrap flex items-center justify-between py-3.5">
            <a href="#top" className="group flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-cream/20 font-display text-[13px] leading-none text-cream transition-colors duration-500 group-hover:border-bronze group-hover:text-bronze">
                MZ
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-[0.3em] text-cream-dim sm:block">
                Mohamed Zarea
              </span>
            </a>
            <nav aria-label="Sections" className="flex items-center gap-6 text-[11px] font-medium uppercase tracking-[0.2em] text-cream-dim sm:gap-8">
              <a href="#work" className="transition-colors hover:text-bronze">
                Work
              </a>
              <a href="#about" className="transition-colors hover:text-bronze">
                About
              </a>
              <a href="#contact" className="transition-colors hover:text-bronze">
                Contact
              </a>
            </nav>
          </div>
        </div>
      </header>

      <div className="rail" aria-hidden="true">
        <div className="flex flex-col items-center gap-3">
          <span className="h-32 w-px bg-cream/15">
            <span className="block w-px bg-bronze transition-[height] duration-300" style={{ height: `${progress * 128}px` }} />
          </span>
          <span className="text-[9px] uppercase tracking-[0.24em] text-cream-mute">Scroll</span>
        </div>
      </div>

      <main id="top" className="relative z-10">
        {/* Hero */}
        <section ref={heroRef} className="relative flex min-h-[100svh] flex-col justify-between pb-12 pt-28">
          <div className="wrap flex items-start justify-between gap-6">
            <p className="eyebrow">Full-Stack Developer · Egypt</p>
            <p className="hidden text-[10px] uppercase tracking-[0.24em] text-cream-mute sm:block">Open to work</p>
          </div>

          <div className="wrap">
            <div className="max-w-[36rem]">
              <h1 className="reveal font-display text-[clamp(2.9rem,8.4vw,6.4rem)] leading-[0.92] tracking-tight">
                Mohamed
                <span className="block sm:pl-16">Zarea</span>
              </h1>
              <div className="reveal mt-8 max-w-md" style={{ ['--delay' as string]: '120ms' }}>
                <p className="text-[15px] leading-relaxed text-cream-dim sm:text-base">
                  I build web applications end to end: React interfaces, Node and Express APIs, and the data layer
                  behind them. Storefronts, dashboards, and the services that keep them running.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a href="#work" className="btn btn-solid">
                    View my work <Arrow />
                  </a>
                  <a href={GITHUB} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    GitHub <Arrow />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Work */}
        <section ref={workRef} id="work" className="relative scroll-mt-20">
          <div className="wrap border-t border-line/70 pt-14 pb-4">
            <div className="reveal flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">Selected work</p>
                <h2 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.4rem)] leading-none tracking-tight">
                  Four projects, <span className="italic text-bronze">lit one at a time</span>
                </h2>
              </div>
              <p className="max-w-xs text-[13px] leading-relaxed text-cream-mute">
                Scroll to walk the gallery. Every project is live, and the code for each one is on GitHub.
              </p>
            </div>
          </div>

          {projects.map((project, i) => (
            <article
              key={project.name}
              data-chapter
              className="relative flex min-h-[88svh] items-end pb-16 pt-[52svh] md:items-center md:pb-0 md:pt-0"
            >
              <div className="wrap w-full">
                <div
                  className={`panel reveal max-w-[24rem] rounded-2xl p-6 transition-opacity duration-700 sm:p-7 ${
                    active === i ? 'opacity-100' : 'md:opacity-55'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-lg text-bronze/90">{project.index}</span>
                    <span className="text-[9px] uppercase tracking-[0.22em] text-cream-mute">{project.kind}</span>
                  </div>
                  <h3 className="mt-3 font-display text-3xl leading-none tracking-tight sm:text-4xl">{project.name}</h3>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-cream-dim">{project.summary}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <li key={tech} className="chip">
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    {project.live && (
                      <a href={project.live} target="_blank" rel="noreferrer" className="arrow-link">
                        Live site <Arrow />
                      </a>
                    )}
                    <a href={project.code} target="_blank" rel="noreferrer" className="arrow-link">
                      Code <Arrow />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* About */}
        <section ref={aboutRef} id="about" className="relative scroll-mt-20">
          <div className="wrap border-t border-line/70 pt-16 md:pt-24">
            <div className="grid gap-12 pb-20 md:grid-cols-[1fr_1.05fr] md:gap-16">
              <div className="reveal order-2 md:order-1">
                <p className="eyebrow">About</p>
                <h2 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02] tracking-tight">
                  Full-stack, <span className="italic text-bronze">hands on</span>
                </h2>
                <div className="mt-7 space-y-5 text-[14.5px] leading-relaxed text-cream-dim">
                  <p>
                    I am a full-stack developer based in Egypt. I work mostly in JavaScript and TypeScript: React on
                    the front end, Node.js and Express on the back end, with MongoDB and Firebase for data. I like
                    building the whole thing: the interface, the API, and the data model behind it.
                  </p>
                  <p>
                    Most of what I know I learned by building. Honey Store is a full e-commerce platform with a
                    storefront, an admin dashboard and its own API. Zarea is a storefront with checkout, stock
                    handling and right-to-left support. NEXORA is an agency landing page. Alongside those I take on
                    freelance work; the CV website in the gallery was built for a client.
                  </p>
                  <p>
                    I studied Management Information Systems at the Higher Institute of Computer, King Marriott, and
                    graduated in 2024. I learn quickly, I care about clean data models and simple code, and I am
                    available to start immediately.
                  </p>
                </div>

                <dl className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
                  {[
                    ['Based in', 'Alexandria'],
                    ['Graduated', '2024'],
                    ['Projects', '04'],
                    ['Status', 'Open'],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-ink/70 px-4 py-4">
                      <dt className="text-[9px] uppercase tracking-[0.2em] text-cream-mute">{label}</dt>
                      <dd className="mt-1.5 text-[13px] text-cream">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="reveal order-1 md:order-2 md:pt-24" style={{ ['--delay' as string]: '120ms' }}>
                <div className="panel rounded-2xl p-6 sm:p-8">
                  <p className="text-[9px] uppercase tracking-[0.26em] text-cream-mute">Toolkit</p>
                  <div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                    {skills.map((group) => (
                      <div key={group.group}>
                        <h3 className="text-[10px] uppercase tracking-[0.2em] text-bronze/85">{group.group}</h3>
                        <ul className="mt-3 space-y-1.5 text-[13.5px] text-cream">
                          {group.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="hairline my-7" />
                  <p className="text-[12px] leading-relaxed text-cream-mute">
                    Management Information Systems, Higher Institute of Computer, King Marriott — 2024.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section ref={contactRef} id="contact" className="relative scroll-mt-20">
          <div className="wrap border-t border-line/70 pt-20 pb-14 md:pt-28">
            <div className="reveal mx-auto max-w-2xl text-center">
              <p className="eyebrow">Available for work</p>
              <h2 className="mt-6 font-display text-[clamp(2.6rem,7vw,5.2rem)] leading-[0.95] tracking-tight">
                Let&rsquo;s build
                <span className="block italic text-bronze">something.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-md text-[14.5px] leading-relaxed text-cream-dim">
                Open to junior full-stack and front-end roles, and to freelance projects. Email is the fastest way to
                reach me.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <a href={`mailto:${EMAIL}`} className="btn btn-solid">
                  {EMAIL}
                </a>
                <a href={GITHUB} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  GitHub <Arrow />
                </a>
              </div>
              <p className="mt-7 text-[11px] uppercase tracking-[0.2em] text-cream-mute">
                Alexandria, Egypt · Replies within a day
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-line/60">
        <div className="wrap flex flex-col items-start justify-between gap-3 py-6 text-[11px] uppercase tracking-[0.16em] text-cream-mute sm:flex-row sm:items-center">
          <p>© 2026 Mohamed Zarea</p>
          <p>React · TypeScript · three.js</p>
        </div>
      </footer>
    </>
  )
}
