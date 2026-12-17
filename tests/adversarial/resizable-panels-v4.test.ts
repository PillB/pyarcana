/**
 * The resizable wrapper must style the attributes react-resizable-panels v4 actually emits.
 *
 * v4 (Dependabot #133) renamed PanelGroup → Group and PanelResizeHandle → Separator, and stopped
 * emitting `data-panel-group-direction`. A separator now carries `aria-orientation`: "vertical"
 * between columns, "horizontal" between rows. The v3 class string keyed every vertical-layout
 * rule on `data-panel-group-direction=vertical`, so under v4 a row separator would stay a 1 px
 * wide column with an unrotated grip — no type error, no crash, just a broken handle.
 *
 * Both behaviours are modeled. The correct one is the wrapper's rendered markup: each separator
 * carries the orientation its group implies, and every orientation rule in its class names an
 * attribute present on that element. The defect is the v3 class string: its orientation rules
 * name an attribute the v4 element never has, and the same check turns red on it.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '../../src/components/ui/resizable.tsx'

const V3_HANDLE_CLASS =
  'bg-border relative flex w-px data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full [&[data-panel-group-direction=vertical]>div]:rotate-90'

function render(orientation: 'horizontal' | 'vertical') {
  return renderToStaticMarkup(
    h(ResizablePanelGroup, { orientation },
      h(ResizablePanel, { defaultSize: 50 }),
      h(ResizableHandle, { withHandle: true }),
      h(ResizablePanel, { defaultSize: 50 })),
  )
}

function separatorOf(html: string): { attrs: Map<string, string>; classes: string[] } {
  const tag = /<div[^>]*role="separator"[^>]*>/.exec(html)?.[0]
  assert.ok(tag, `no element with role="separator" in the rendered group:\n${html}`)
  const attrs = new Map([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
  return { attrs, classes: (attrs.get('class') ?? '').split(/\s+/) }
}

/** Orientation rules a class list keys on, as [attribute, value] pairs. */
function orientationRules(classes: string[]): Array<[string, string]> {
  const rules: Array<[string, string]> = []
  for (const c of classes) {
    // Tailwind's `aria-[k=v]:` and `data-[k=v]:` variants, and arbitrary `[&[attr=v]>div]:`.
    const variant = /^(aria|data)-\[([\w-]+)=([\w-]+)\]:/.exec(c)
    if (variant) rules.push([`${variant[1]}-${variant[2]}`, variant[3]])
    const arbitrary = /^\[&\[((?:aria|data)-[\w-]+)=([\w-]+)\]/.exec(c)
    if (arbitrary) rules.push([arbitrary[1], arbitrary[2]])
  }
  return rules
}

/** Each orientation rule must name an attribute the separator really carries, or it never fires. */
function deadRules(sep: ReturnType<typeof separatorOf>): string[] {
  return orientationRules(sep.classes)
    .filter(([attr]) => !sep.attrs.has(attr))
    .map(([attr, value]) => `${attr}=${value}`)
}

test('a separator between columns is vertical, between rows horizontal', () => {
  assert.equal(separatorOf(render('horizontal')).attrs.get('aria-orientation'), 'vertical')
  assert.equal(separatorOf(render('vertical')).attrs.get('aria-orientation'), 'horizontal')
})

test('every orientation rule in the handle class names an attribute the separator carries', () => {
  const sep = separatorOf(render('vertical'))
  assert.ok(orientationRules(sep.classes).length >= 5, 'the row-separator rules went missing')
  assert.deepEqual(deadRules(sep), [], 'these class rules can never match a v4 separator')
})

test('the v3 class string is caught: its rules name an attribute v4 never emits', () => {
  const sep = separatorOf(render('vertical'))
  const v3 = { attrs: sep.attrs, classes: V3_HANDLE_CLASS.split(' ') }
  assert.ok(deadRules(v3).includes('data-panel-group-direction=vertical'), 'the defect model no longer reproduces the v3 failure')
})
