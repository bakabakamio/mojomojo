interface HastNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

function isWhitespaceText(node: HastNode): boolean {
  return node.type === 'text' && (!node.value || node.value.trim() === '')
}

function transformChildren(node: HastNode): void {
  if (!node.children) {
    return
  }

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i]
    if (child.type === 'element' && child.tagName === 'p' && child.children) {
      const meaningful = child.children.filter(c => !isWhitespaceText(c))
      if (meaningful.length === 1 && meaningful[0].type === 'element' && meaningful[0].tagName === 'img') {
        const img = meaningful[0]
        const rawAlt = img.properties?.alt
        const alt = typeof rawAlt === 'string' ? rawAlt.trim() : ''
        if (alt) {
          node.children[i] = {
            type: 'element',
            tagName: 'figure',
            properties: { className: ['prose-figure'] },
            children: [
              img,
              {
                type: 'element',
                tagName: 'figcaption',
                properties: {},
                children: [{ type: 'text', value: alt }],
              },
            ],
          }
          continue
        }
      }
    }
    transformChildren(child)
  }
}

export function rehypeImageCaption() {
  return (tree: HastNode) => {
    transformChildren(tree)
  }
}
