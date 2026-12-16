"use client"

import * as React from "react"

import { startDandelionIntro } from "@/lib/dandelion-intro"

const QUOTE =
  "In the beginner’s mind there are many possibilities, but in the expert’s mind there are few."
const AUTHOR = "Shunryu Suzuki"
const QUOTE_WORDS = QUOTE.split(" ")

// Starting state for the entrance: hidden and 6px low. The intro engine
// animates these in once the dandelion is up.
const hidden = { opacity: 0, transform: "translateY(6px)" }

// Covers the homepage with a dot dandelion and a quote. On tap (or Enter /
// Space), the seeds and the quote's letters blow apart and settle onto the
// homepage text, then this unmounts. The homepage itself stays in the DOM
// underneath, so screen readers and search engines read it as usual.
function DandelionIntro({ targetId }: { targetId: string }) {
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const blockRef = React.useRef<HTMLDivElement>(null)
  const quoteRef = React.useRef<HTMLParagraphElement>(null)
  const authorRef = React.useRef<HTMLSpanElement>(null)
  const hintRef = React.useRef<HTMLSpanElement>(null)
  const [done, setDone] = React.useState(false)

  React.useEffect(() => {
    const overlay = overlayRef.current
    const canvas = canvasRef.current
    const page = document.getElementById(targetId)
    if (!overlay || !canvas || !page) {
      // nothing to land on: get out of the way
      const id = requestAnimationFrame(() => setDone(true))
      return () => cancelAnimationFrame(id)
    }
    overlay.focus({ preventScroll: true })
    return startDandelionIntro({
      overlay,
      canvas,
      page,
      block: blockRef.current,
      quote: quoteRef.current,
      attribution: authorRef.current,
      hint: hintRef.current,
      onDone: () => setDone(true),
    })
  }, [targetId])

  if (done) return null

  return (
    <>
      {/* Without JavaScript the intro can't play, so don't cover the page */}
      <noscript
        dangerouslySetInnerHTML={{
          __html: "<style>#dandelion-intro{display:none}</style>",
        }}
      />
      <div
        id="dandelion-intro"
        ref={overlayRef}
        role="button"
        tabIndex={0}
        aria-label="Enter site"
        className="fixed inset-0 z-50 cursor-pointer touch-none bg-background outline-none [-webkit-tap-highlight-color:transparent]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden
          className="absolute inset-0 block size-full"
        />
        <div
          ref={blockRef}
          aria-hidden
          className="invisible absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] px-6 select-none sm:bottom-10 sm:px-10"
        >
          {/* same text style as the Today paragraph on the homepage */}
          <p ref={quoteRef} className="max-w-md text-muted-foreground">
            {QUOTE_WORDS.map((word, i) => (
              <React.Fragment key={i}>
                {i > 0 && " "}
                <span data-word className="inline-block" style={hidden}>
                  {word}
                </span>
              </React.Fragment>
            ))}
          </p>
          <p className="mt-3 grid font-mono text-xs/[18px] font-light text-muted-foreground">
            <span ref={authorRef} className="[grid-area:1/1]" style={hidden}>
              {AUTHOR}
            </span>
            <span
              ref={hintRef}
              className="[grid-area:1/1]"
              style={{ opacity: 0 }}
            >
              Tap anywhere
            </span>
          </p>
        </div>
      </div>
    </>
  )
}

export { DandelionIntro }
