import type { ReactNode } from 'react'
import { FileText } from 'lucide-react'

/**
 * Skeuomorphic frames for teaching figures (owner, 11 Dec 2026: «always adding the frame of a
 * computer screen and files»). A newcomer reads a drawing faster when it looks like the thing it
 * stands for: what happens in a terminal or an editor sits in a computer window; a comparison,
 * a map or a table sits on a sheet of paper. The frame is chrome only: it carries no lesson
 * content, so it is hidden from screen readers and the figure's alt keeps the whole meaning.
 */
export function ScreenFrame({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div data-frame="screen">
      {/* Monitor bezel around a window with its title bar. */}
      <div className="rounded-xl border border-border bg-zinc-200 p-1.5 shadow-md dark:bg-zinc-800">
        <div className="overflow-hidden rounded-md border border-border bg-card">
          <div className="flex items-center gap-1.5 border-b border-border bg-muted px-3 py-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />
            {title && <span className="ml-2 min-w-0 truncate text-[13px] text-muted-foreground">{title}</span>}
          </div>
          <div className="overflow-x-auto p-3">{children}</div>
        </div>
      </div>
      {/* The stand: two small shapes, enough to read as a monitor without taking room. */}
      <div aria-hidden="true" className="mx-auto h-2 w-10 bg-zinc-300 dark:bg-zinc-700" />
      <div aria-hidden="true" className="mx-auto h-1.5 w-24 rounded-b-md bg-zinc-300 dark:bg-zinc-700" />
    </div>
  )
}

export function FileFrame({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div data-frame="file" className="relative drop-shadow-sm">
      {/* A sheet with its top-right corner folded over. */}
      <div className="rounded-md border border-border bg-card [clip-path:polygon(0_0,calc(100%-20px)_0,100%_20px,100%_100%,0_100%)]">
        {title && (
          <div className="flex items-center gap-2 border-b border-border px-3 py-2 pr-8" aria-hidden="true">
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 truncate text-[13px] text-muted-foreground">{title}</span>
          </div>
        )}
        <div className="overflow-x-auto p-3">{children}</div>
      </div>
      <span
        aria-hidden="true"
        className="absolute right-0 top-0 h-5 w-5 rounded-bl-md border-b border-l border-border bg-muted"
      />
    </div>
  )
}

export function DeviceFrame({ kind, title, children }: { kind: 'screen' | 'file'; title?: string; children: ReactNode }) {
  return kind === 'screen' ? <ScreenFrame title={title}>{children}</ScreenFrame> : <FileFrame title={title}>{children}</FileFrame>
}
