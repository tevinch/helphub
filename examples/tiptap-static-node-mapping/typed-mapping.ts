import type { renderToReactElement } from '@tiptap/static-renderer/pm/react'

type RendererOptions = NonNullable<Parameters<typeof renderToReactElement>[0]['options']>
type RendererMapping = NonNullable<RendererOptions['nodeMapping']>
type RendererProps = Parameters<RendererMapping[string]>[0]

type NodeShape = { type: string; attrs?: object }
type NodeAttrs<Shape> = Shape extends { attrs: infer Attrs }
  ? Readonly<Attrs>
  : Record<never, never>

type NodeProps<Shape> = Omit<RendererProps, 'node'> & {
  node: Omit<RendererProps['node'], 'attrs'> & { readonly attrs: NodeAttrs<Shape> }
}

type Mapping<Shapes extends NodeShape> = {
  [Name in Shapes['type']]?: (
    props: NodeProps<Extract<Shapes, { type: Name }>>,
  ) => ReturnType<RendererMapping[string]>
}

export function defineNodeMapping<Shapes extends NodeShape>() {
  return (mapping: Mapping<Shapes>): RendererMapping => {
    // The registered extensions supply the attribute shapes for their own keys.
    return mapping as unknown as RendererMapping
  }
}
