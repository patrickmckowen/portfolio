import { DandelionIntro } from "@/components/dandelion-intro"

const experience = [
  {
    company: "Linktree",
    title: "Principal Product Designer",
    years: "2024–Now",
    summary: "Lead design for the core product, and new agentic experiences.",
  },
  {
    company: "Cameo",
    title: "Senior Product Designer",
    years: "2021–2023",
    summary:
      "Led design on Cameo for Business, a zero-to-one B2B marketplace for celebrity marketing videos. Also led the design system team.",
  },
  {
    company: "JDRF",
    title: "Product Design Director",
    years: "2012–2020",
    summary:
      "Built the first design and product teams at this science and health research foundation.",
  },
  {
    company: "Freelance",
    title: "Designer & Developer",
    years: "2010–2013",
    summary:
      "Self-employed designer and developer in the Bay Area before going in-house.",
  },
] as const

const contact = [
  {
    label: "Email",
    value: "patrick.mckowen@gmail.com",
    href: "mailto:patrick.mckowen@gmail.com",
  },
  {
    label: "LinkedIn",
    value: "in/pmckowen",
    href: "https://www.linkedin.com/in/pmckowen/",
  },
] as const

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-3 text-sm/5 text-muted-foreground">
      <span className="min-w-0">{label}</span>
      <span
        aria-hidden
        data-intro="leader"
        className="min-w-6 flex-1 border-t border-dashed border-leader"
      />
      {children}
    </div>
  )
}

const sectionTitle = "text-lg/7 font-semibold"

export default function Page() {
  return (
    <>
      <DandelionIntro targetId="page" />
      <div id="page" className="mx-auto max-w-[752px] px-6 pt-24 pb-20">
        <header>
          <h1 className="text-lg/7 font-semibold">Patrick McKowen</h1>
          <p className="text-muted-foreground">Product Designer</p>
          <div
            aria-hidden
            data-intro="rule"
            className="mt-12 h-[3px] w-12 bg-stub"
          />
        </header>

        <main>
          <section aria-labelledby="today" className="mt-12">
            <h2 id="today" className={sectionTitle}>
              Today
            </h2>
            <p className="mt-3 text-muted-foreground">
              I’m working on two open questions at{" "}
              <strong className="font-semibold text-foreground">
                Linktree
              </strong>
              : what AI should do for creators, and how a design team scales its
              judgment as software gets easier to build.
            </p>
          </section>

          <section aria-labelledby="experience" className="mt-16">
            <h2 id="experience" className={sectionTitle}>
              Experience
            </h2>
            <ol className="mt-3">
              {experience.map((role) => (
                <li key={role.company} className="pt-4 pb-5">
                  <h3 className="font-semibold">{role.company}</h3>
                  <div className="mt-2">
                    <Row label={role.title}>
                      <span className="shrink-0 font-mono text-xs/[18px] font-light">
                        {role.years}
                      </span>
                    </Row>
                  </div>
                  {role.summary && (
                    <p className="mt-2 text-sm/5 text-muted-foreground">
                      {role.summary}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="contact" className="mt-[103px]">
            <h2 id="contact" className={sectionTitle}>
              Contact
            </h2>
            <ul className="mt-3">
              {contact.map((item) => (
                <li key={item.label} className="py-2">
                  <Row label={item.label}>
                    <a
                      href={item.href}
                      className="shrink-0 text-foreground underline decoration-leader underline-offset-4 hover:decoration-current"
                    >
                      {item.value}
                    </a>
                  </Row>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </>
  )
}
