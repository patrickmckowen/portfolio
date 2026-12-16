"use client"

import * as React from "react"

import { startDandelionIntro } from "@/lib/dandelion-intro"

// Covers the homepage with a dot dandelion. On a tap, scroll or swipe (or
// Enter / Space), the seeds blow apart and settle onto the homepage text,
// then this unmounts. The homepage itself stays in the DOM underneath, so
// screen readers and search engines read it as usual.
function DandelionIntro({ targetId }: { targetId: string }) {
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const hintRef = React.useRef<HTMLParagraphElement>(null)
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
        <p
          ref={hintRef}
          aria-hidden
          className="absolute inset-x-0 bottom-[max(32px,env(safe-area-inset-bottom))] text-center font-mono text-xs/[18px] font-light text-muted-foreground select-none"
          style={{ opacity: 0 }}
        >
          Tap anywhere
        </p>
      </div>
    </>
  )
}

export { DandelionIntro }
