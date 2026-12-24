<script setup lang="ts">
import { useIntersectionObserver, usePreferredReducedMotion, useRafFn } from '@vueuse/core'
import { ChevronLeft, ChevronRight, Pause, Play } from '@lucide/vue'
import { diagrams } from '~/lib/diagrams/connect-flow.ts'
import type { Diagram } from '~/lib/diagrams/model.ts'
import { cssColors } from '~/lib/diagrams/palette.ts'
import { PICTURE_DIR, pictureName } from '~/lib/diagrams/pictures.ts'
import { createPlayer, frameAt, next, pause, play, previous, selectFlow, selectStep, tick } from '~/lib/diagrams/player.ts'
import type { PlayerState } from '~/lib/diagrams/player.ts'
import { renderScene } from '~/lib/diagrams/render.ts'
import type { SceneTexts } from '~/lib/diagrams/render.ts'

// A step-by-step diagram: tabs for the flows, the scene with a marker moving along the active step,
// controls, and the steps as an ordered list. The drawing is `renderScene` (also used for the still pictures),
// the clock is `player.ts`; this component only connects them to the page.
const props = defineProps<{ diagram: string }>()

const { t } = useI18n()
const base = 'docs.sync.sections.discovery.connect'

const definition = computed<Diagram | undefined>(() => diagrams[props.diagram])
if (definition.value === undefined && import.meta.dev) {
  console.warn(`DocsFlowDiagram: unknown diagram "${props.diagram}"`)
}

const id = useId()
const headingId = `${id}-title`
const panelId = `${id}-panel`
const tabId = (flow: string) => `${id}-tab-${flow}`

const texts = computed<SceneTexts>(() => {
  const d = definition.value
  const key = (path: string) => t(`${base}.${path}`)
  return {
    aria: key('aria'),
    flows: Object.fromEntries((d?.flows ?? []).map((flow) => [flow.id, key(`flows.${flow.id}`)])),
    parts: Object.fromEntries(
      (d?.parts ?? []).map((part) => [part.id, { title: key(`parts.${part.id}.title`), sub: key(`parts.${part.id}.sub`) }])
    ),
    connections: Object.fromEntries(
      (d?.connections ?? []).filter((c) => c.label).map((c) => [c.id, key(`connections.${c.id}`)])
    ),
    steps: Object.fromEntries((d?.steps ?? []).map((step) => [step.id, key(`steps.${step.id}`)])),
  }
})

// The player state is split: what the template reads is reactive, the elapsed time changes every frame and is not,
// so a frame does not re-render the component.
const flowId = ref(definition.value?.flows[0]?.id ?? '')
const stepIndex = ref(0)
const playing = ref(false)
let elapsed = 0

const snapshot = (): PlayerState => ({ flow: flowId.value, step: stepIndex.value, playing: playing.value, elapsed })

const flow = computed(() => definition.value?.flows.find((candidate) => candidate.id === flowId.value))
const stepIds = computed(() => flow.value?.steps ?? [])

const sceneHtml = computed(() =>
  definition.value === undefined
    ? ''
    : renderScene(definition.value, flowId.value, stepIndex.value, texts.value, cssColors)
)

const scene = ref<HTMLElement | null>(null)
const marker = ref<SVGCircleElement | null>(null)
const root = ref<HTMLElement | null>(null)
const viewport = ref<HTMLElement | null>(null)

/** Puts the marker where the player's clock says; hides it when no marker travels. */
function moveMarker() {
  const d = definition.value
  const circle = marker.value
  if (d === undefined || circle === null) return
  const frame = frameAt(d, flowId.value, stepIndex.value, elapsed)
  const step = d.steps.find((candidate) => candidate.id === stepIds.value[stepIndex.value])
  const connection = frame === null ? undefined : step?.uses[frame.segment]
  const path =
    connection === undefined ? null : scene.value?.querySelector<SVGPathElement>(`[data-connection="${connection}"]`)
  if (frame === null || !path) {
    circle.setAttribute('visibility', 'hidden')
    return
  }
  // The path runs the way the connection is drawn; a marker on its way back runs it the other way
  const length = path.getTotalLength()
  const point = path.getPointAtLength(length * (frame.reverse ? 1 - frame.progress : frame.progress))
  circle.setAttribute('cx', String(point.x))
  circle.setAttribute('cy', String(point.y))
  circle.setAttribute('visibility', 'visible')
}

function apply(state: PlayerState) {
  flowId.value = state.flow
  stepIndex.value = state.step
  playing.value = state.playing
  elapsed = state.elapsed
  moveMarker()
}

const act = (change: (d: Diagram, state: PlayerState) => PlayerState) => {
  if (definition.value !== undefined) apply(change(definition.value, snapshot()))
}

const visible = ref(false)
const running = computed(() => playing.value && visible.value)
const clock = useRafFn(
  ({ delta }) => {
    if (definition.value !== undefined) apply(tick(definition.value, snapshot(), delta))
  },
  { immediate: false }
)

watch(running, (on) => (on ? clock.resume() : clock.pause()))
// The scene is replaced when the language or the step changes; the marker follows the new elements
watch(sceneHtml, () => nextTick(moveMarker))

const reducedMotion = usePreferredReducedMotion()

/**
 * On a narrow screen the scene is wider than its box and scrolls inside it (FR-011). When the step or the flow changes,
 * the box scrolls to the connections of the new step, so the part that matters is on screen without the visitor
 * having to look for it. It moves once per step, never per frame, and jumps instead of gliding for reduced motion.
 */
function showStep() {
  const box = viewport.value
  const d = definition.value
  const svg = scene.value?.querySelector('svg')
  if (!box || d === undefined || !svg || box.scrollWidth <= box.clientWidth) return
  const step = d.steps.find((candidate) => candidate.id === stepIds.value[stepIndex.value])
  let left = Infinity
  let right = -Infinity
  for (const connection of [...(step?.uses ?? []), ...(step?.failed ?? [])]) {
    const path = scene.value?.querySelector<SVGGraphicsElement>(`[data-connection="${connection}"]`)
    if (!path) continue
    const bounds = path.getBBox()
    left = Math.min(left, bounds.x)
    right = Math.max(right, bounds.x + bounds.width)
  }
  if (!Number.isFinite(left)) return
  const unit = svg.getBoundingClientRect().width / d.size[0]
  const centre = ((left + right) / 2) * unit
  box.scrollTo({ left: Math.max(0, centre - box.clientWidth / 2), behavior: reducedMotion.value === 'reduce' ? 'auto' : 'smooth' })
}
watch([flowId, stepIndex], () => nextTick(showStep), { flush: 'post' })
onMounted(() => {
  if (definition.value !== undefined) {
    apply(createPlayer(definition.value, { reducedMotion: reducedMotion.value === 'reduce' }))
    nextTick(showStep)
  }
})

// The flow runs only while the section is on screen
useIntersectionObserver(root, ([entry]) => {
  visible.value = entry?.isIntersecting ?? false
})

const tabs = ref<HTMLElement[]>([])
function onTabKey(event: KeyboardEvent, index: number) {
  const flows = definition.value?.flows ?? []
  const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: flows.length - 1 }[event.key]
  if (target === undefined) return
  event.preventDefault()
  const wrapped = (target + flows.length) % flows.length
  const chosen = flows[wrapped]
  if (chosen === undefined) return
  act((d, state) => selectFlow(d, state, chosen.id))
  nextTick(() => tabs.value[wrapped]?.focus())
}

// Without JavaScript the live scene and the tabs do nothing; the still picture of the first flow stands in for them
// (FR-018). The step list below is server-rendered text either way.
const stillBase = `/${PICTURE_DIR.replace(/^public\//, '')}`
const still = computed(() => {
  const first = definition.value?.flows[0]
  if (first === undefined) return undefined
  return {
    light: `${stillBase}/${pictureName(first.id, 'light')}`,
    dark: `${stillBase}/${pictureName(first.id, 'dark')}`,
    alt: `${t(`${base}.flows.${first.id}`)}. ${t(`${base}.aria`)}`,
    steps: first.steps.map((step) => t(`${base}.steps.${step}`)),
  }
})

if (definition.value !== undefined) {
  useHead({ noscript: [{ key: 'flow-diagram-no-script', innerHTML: '<style>.flow-live { display: none; }</style>' }] })
}

const position = computed(() => t(`${base}.position`, { n: stepIndex.value + 1, total: stepIds.value.length }))
const size = computed(() => definition.value?.size ?? [1, 1])
</script>

<template>
  <section v-if="definition" ref="root" :aria-labelledby="headingId" class="my-8 rounded-lg border bg-card p-4 md:p-6">
    <h3 :id="headingId" class="text-lg font-semibold mb-4">{{ t(`${base}.title`) }}</h3>

    <noscript v-if="still" data-allow-mismatch="children">
      <picture>
        <source media="(prefers-color-scheme: dark)" :srcset="still.dark" />
        <img :src="still.light" :alt="still.alt" class="mb-4 w-full rounded-md border" />
      </picture>
      <ol class="mb-4 list-decimal space-y-1 pl-6 text-sm">
        <li v-for="(step, index) in still.steps" :key="index">{{ step }}</li>
      </ol>
    </noscript>

    <div role="tablist" :aria-label="t(`${base}.title`)" class="flow-live flex flex-wrap gap-2 mb-4">
      <button
        v-for="(item, index) in definition.flows"
        :id="tabId(item.id)"
        :key="item.id"
        :ref="(el) => { if (el) tabs[index] = el as HTMLElement }"
        type="button"
        role="tab"
        :aria-selected="item.id === flowId"
        :aria-controls="panelId"
        :tabindex="item.id === flowId ? 0 : -1"
        class="rounded-md border px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50"
        :class="item.id === flowId ? 'border-primary bg-hover text-foreground' : 'text-muted-foreground hover:text-foreground'"
        @click="act((d, state) => selectFlow(d, state, item.id))"
        @keydown="onTabKey($event, index)"
      >
        {{ t(`${base}.flows.${item.id}`) }}
      </button>
    </div>

    <div :id="panelId" role="tabpanel" :aria-labelledby="tabId(flowId)">
      <!-- The box scrolls sideways on a narrow screen, the page does not -->
      <div ref="viewport" class="flow-live overflow-x-auto rounded-md border bg-background outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" tabindex="0">
        <div class="relative min-w-[900px]">
          <div ref="scene" class="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full" v-html="sceneHtml" />
          <svg
            class="pointer-events-none absolute inset-0 h-full w-full"
            :viewBox="`0 0 ${size[0]} ${size[1]}`"
            aria-hidden="true"
          >
            <circle ref="marker" r="7" visibility="hidden" style="fill: var(--primary); stroke: var(--card); stroke-width: 2" />
          </svg>
        </div>
      </div>

      <ClientOnly>
        <div class="mt-4 flex flex-wrap items-center gap-2">
          <ShadcnButton
            variant="outline"
            size="icon"
            :aria-label="t(`${base}.controls.previous`)"
            :disabled="stepIndex === 0"
            @click="act(previous)"
          >
            <ChevronLeft aria-hidden="true" />
          </ShadcnButton>
          <ShadcnButton
            variant="outline"
            size="icon"
            :aria-label="playing ? t(`${base}.controls.pause`) : t(`${base}.controls.play`)"
            @click="act((_, state) => (state.playing ? pause(state) : play(state)))"
          >
            <Pause v-if="playing" aria-hidden="true" />
            <Play v-else aria-hidden="true" />
          </ShadcnButton>
          <ShadcnButton
            variant="outline"
            size="icon"
            :aria-label="t(`${base}.controls.next`)"
            :disabled="stepIndex === stepIds.length - 1"
            @click="act(next)"
          >
            <ChevronRight aria-hidden="true" />
          </ShadcnButton>
          <span class="ml-2 text-sm text-muted-foreground" aria-live="polite">{{ position }}</span>
        </div>
      </ClientOnly>

      <ol class="flow-live mt-4 space-y-1" role="list">
        <li v-for="(stepId, index) in stepIds" :key="`${flowId}-${index}`">
          <button
            type="button"
            class="flex w-full items-start gap-3 rounded-md border border-transparent px-2 py-1.5 text-left text-sm outline-none transition-colors hover:bg-hover focus-visible:ring-[3px] focus-visible:ring-ring/50"
            :class="index === stepIndex ? 'border-border bg-hover' : ''"
            :aria-current="index === stepIndex ? 'step' : undefined"
            @click="act((d, state) => selectStep(d, state, index))"
          >
            <span
              class="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 border-primary bg-card text-[11px] font-bold leading-none text-foreground"
              aria-hidden="true"
            >
              {{ index + 1 }}
            </span>
            <span class="text-foreground">{{ t(`${base}.steps.${stepId}`) }}</span>
          </button>
        </li>
      </ol>
    </div>
  </section>
</template>
