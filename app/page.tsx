const EMAIL = "patrick.mckowen@gmail.com"
const LINKEDIN = "https://www.linkedin.com/in/pmckowen/"

const experience = [
  {
    company: "Linktree",
    title: "Principal Product Designer",
    meta: "2024–present · Senior → Staff → Principal",
    summary:
      "Working on tools that help people curate, grow, and monetize their digital universe.",
    result: null,
  },
  {
    company: "Cameo",
    title: "Senior Product Designer",
    meta: "2021–2023",
    summary:
      "Led design on Cameo for Business, a zero-to-one marketplace connecting brands with creators, and led the Cameo Design System team.",
    result: ["95%", "reduction in staff time spent on licensing"],
  },
  {
    company: "JDRF",
    title: "Product Design Director",
    meta: "2012–2020 · Senior → Manager → Director",
    summary:
      "Established the first design and product management teams at the type 1 diabetes nonprofit (now Breakthrough T1D). As director, I was a player-coach, designing its consumer products while managing designers, PMs, and a front-end developer.",
    result: ["88%", "improvement in usability scores after unifying navigation"],
  },
] as const

const praise = [
  {
    lead: "Patrick helped elevate the work of everyone around him.",
    rest: " His thoughtful approach to design and exceptional communication skills made complex projects feel simple.",
    name: "Jason Culbertson",
    role: "VP of Design, Cameo",
  },
  {
    lead: "Patrick is unnaturally good at asking first-principle questions",
    rest: " to ensure he and his team are on the right path.",
    name: "Prescott Rynewicz",
    role: "Engineering Manager, Cameo",
  },
] as const

const link =
  "text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t border-border py-12 md:py-16 lg:grid-cols-[11rem_1fr] lg:gap-12"
    >
      <h2 id={id} className="font-mono text-[0.8125rem] text-muted-foreground">
        {title}
      </h2>
      <div className="max-w-[40rem]">{children}</div>
    </section>
  )
}

export default function Page() {
  return (
    <div className="mx-auto max-w-[66rem] px-5 pb-24 sm:px-8 md:px-12">
      <header className="flex items-baseline justify-between gap-4 pt-8 md:pt-12">
        <p className="font-medium tracking-tight">Patrick McKowen</p>
        <p className="font-mono text-[0.8125rem] text-muted-foreground">
          Oakland, CA
        </p>
      </header>

      <main>
        <div className="pt-16 pb-12 md:pt-32 md:pb-16">
          <h1 className="max-w-[22ch] font-serif text-[2.5rem] leading-[1.12] font-light tracking-[-0.02em] text-muted-foreground sm:text-5xl md:max-w-[25ch] md:text-[4rem] md:leading-[1.08]">
            <span className="text-foreground">Hi there, I’m Patrick</span>—a
            product designer working to uplift people with humane technology.
          </h1>
          <p className="mt-8 max-w-[36rem] text-lg leading-relaxed text-muted-foreground md:mt-12 lg:ml-[calc(11rem+3rem)]">
            I’m a Principal Product Designer at Linktree, where I lead design
            for the core product and AI. I’m self-taught, with an insatiable
            curiosity about people and technology. I use system thinking to
            solve ambiguous problems, and find joy in the pursuit of craft.
          </p>
        </div>

        <Section id="experience" title="Experience">
          <ol className="space-y-10">
            {experience.map((role) => (
              <li key={role.company}>
                <h3 className="font-serif text-2xl tracking-[-0.01em]">
                  {role.company}
                </h3>
                <p className="mt-1 font-medium">{role.title}</p>
                <p className="mt-1 font-mono text-[0.8125rem] text-muted-foreground">
                  {role.meta}
                </p>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {role.summary}
                </p>
                {role.result && (
                  <p className="mt-4 text-muted-foreground">
                    <span className="text-foreground tabular-nums">
                      {role.result[0]}
                    </span>{" "}
                    {role.result[1]}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Section>

        <Section id="praise" title="Praise">
          <div className="space-y-12">
            {praise.map((quote) => (
              <figure key={quote.name}>
                <blockquote className="font-serif text-xl leading-snug text-muted-foreground md:text-2xl">
                  <p>
                    “<span className="text-foreground">{quote.lead}</span>
                    {quote.rest}”
                  </p>
                </blockquote>
                <figcaption className="mt-4 text-[0.9375rem]">
                  {quote.name}
                  <span className="text-muted-foreground">, {quote.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section id="contact" title="Contact">
          <p className="font-serif text-xl leading-snug text-muted-foreground md:text-2xl">
            Say hello at{" "}
            <a href={`mailto:${EMAIL}`} className={link}>
              {EMAIL}
            </a>
            , or find me on{" "}
            <a href={LINKEDIN} className={link}>
              LinkedIn
            </a>
            .
          </p>
        </Section>
      </main>
    </div>
  )
}
