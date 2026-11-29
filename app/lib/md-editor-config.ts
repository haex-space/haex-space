import { config } from 'md-editor-v3'

/**
 * Extension descriptions are publisher-controlled markdown rendered on public
 * pages. md-editor-v3 extends its HTML allowlist with <iframe> (meant for
 * embedded videos), which would let a publisher frame any site inside the
 * marketplace. Importing this module replaces that allowlist; the two extras
 * kept are what the renderer itself emits (image classes, task-list checkboxes).
 */
config({
  markdownItPlugins: plugins =>
    plugins.map(plugin =>
      plugin.type === 'xss'
        ? {
            ...plugin,
            options: {
              xss: (xss: { getDefaultWhiteList: () => Record<string, string[]> }) => {
                const whiteList = xss.getDefaultWhiteList()
                return {
                  whiteList: {
                    ...whiteList,
                    img: [...(whiteList.img ?? []), 'class'],
                    input: ['class', 'disabled', 'type', 'checked'],
                  },
                }
              },
            },
          }
        : plugin,
    ),
})
