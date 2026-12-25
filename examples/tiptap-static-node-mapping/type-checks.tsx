import type { CustomNodes } from './example.js'
import { defineNodeMapping } from './typed-mapping.js'

const mapping = defineNodeMapping<CustomNodes>()

mapping({
  // @ts-expect-error The extension name is callout.
  calout: () => null,
})

mapping({
  // @ts-expect-error The attribute is variant.
  callout: ({ node }) => node.attrs.varaint,
})

mapping({
  callout: ({ node }) => {
    // @ts-expect-error Variant is the union 'info' | 'warn'.
    const style: 'success' = node.attrs.variant
    return style
  },
})

mapping({
  // @ts-expect-error Divider has no variant.
  divider: ({ node }) => node.attrs.variant,
})

mapping({ divider: () => <hr /> })
