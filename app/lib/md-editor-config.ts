import { config, XSSPlugin } from 'md-editor-v3'

type XssOptions = Parameters<typeof XSSPlugin>[1]

/**
 * Extension descriptions are publisher-controlled markdown rendered on public
 * pages. md-editor-v3 passes raw HTML through unless its xss plugin is added,
 * writes the language of a code block into the page unescaped, and runs the
 * content of `echarts` code blocks as JavaScript. Importing this module closes
 * all three.
 *
 * The plugin's own allowlist also lets <iframe> through (meant for embedded
 * videos), which would let a publisher frame any site inside the marketplace, so
 * it is replaced. The two extras kept are what the renderer itself emits (image
 * classes, task-list checkboxes).
 */
const xssOptions: XssOptions = {
  xss: (xss) => {
    const whiteList = xss.getDefaultWhiteList()
    return {
      whiteList: {
        ...whiteList,
        img: [...(whiteList.img ?? []), 'class'],
        input: ['class', 'disabled', 'type', 'checked'],
      },
    }
  },
}

/** What a language or a block title (`js [main.ts]`) is made of; no quotes, angle brackets or entities */
const FENCE_INFO_FORBIDDEN = /[^\p{L}\p{N}\s_+#.:,@/()[\]{}-]/gu

/**
 * md-editor-v3 loads its optional libraries from unpkg.com, which would send the
 * address of every visitor there. These props of MdPreview and MdEditor and the
 * placeholders below keep it from loading any of them.
 */
export const noExternalLibraries = {
  noEcharts: true,
  noHighlight: true,
  noKatex: true,
  noMermaid: true,
}

config({
  editorExtensions: {
    // Without a prop to turn them off; the toolbar offers neither of the two
    screenfull: { instance: { isEnabled: false } },
    cropper: { instance: class {} },
  },
  markdownItConfig: (md) => {
    md.core.ruler.push('safe-fence-info', (state) => {
      for (const token of state.tokens) {
        if (token.type === 'fence') token.info = token.info.replace(FENCE_INFO_FORBIDDEN, '')
      }
    })
  },
  markdownItPlugins: plugins => [
    ...plugins.filter(plugin => plugin.type !== 'echarts'),
    { type: 'xss', plugin: XSSPlugin, options: xssOptions },
  ],
})
