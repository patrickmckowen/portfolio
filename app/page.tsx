import Image from "next/image"

const experience = [
  {
    company: "Linktree",
    title: "Principal Product Designer",
    years: "2024–now",
    summary: "Core product and AI.",
  },
  {
    company: "Cameo",
    title: "Senior Product Designer",
    years: "2021–2023",
    summary: "Cameo for Business and the design system.",
  },
  {
    company: "JDRF",
    title: "Product Design Director",
    years: "2012–2020",
    summary: "Built the first design and product teams, then led them.",
  },
  {
    company: "Freelance",
    title: "Designer & Developer",
    years: "2010–2013",
    summary: null,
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
        className="min-w-6 flex-1 border-t border-dashed border-leader"
      />
      {children}
    </div>
  )
}

const sectionTitle = "text-lg/7 font-semibold"

export default function Page() {
  return (
    <div className="mx-auto max-w-[752px] px-6 pt-24 pb-20">
      <header>
        <Image
          src="/headshot.jpg"
          alt="Patrick McKowen"
          width={56}
          height={56}
          sizes="56px"
          preload
          className="size-14 rounded-full object-cover"
        />
        <h1 className="mt-4 text-lg/7 font-semibold">Patrick McKowen</h1>
        <p className="text-muted-foreground">Product Designer</p>
        <div aria-hidden className="mt-12 h-[3px] w-12 bg-stub" />
      </header>

      <main>
        <section aria-labelledby="today" className="mt-12">
          <h2 id="today" className={sectionTitle}>
            Today
          </h2>
          <p className="mt-3 text-muted-foreground">
            Principal Product Designer at{" "}
            <strong className="font-semibold text-foreground">Linktree</strong>,
            working to uplift people with humane technology.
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
  )
}
