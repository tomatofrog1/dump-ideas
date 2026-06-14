export function buildSectionContext(section: any, nodes: any[]): string {
  if (!section) return ''
  
  const sectionNodes = nodes.filter(n => n.parentId === section.id || n.section_id === section.id)
  
  if (sectionNodes.length === 0) return ''

  let out = `== ${section.data?.label?.toUpperCase() || section.label?.toUpperCase() || 'SECTION'} ==\n`
  
  sectionNodes.forEach(node => {
    // If it's an Inspo node and has an image path, format it accordingly
    if (node.type === 'inspo') {
      const fileName = node.data?.metadata?.storagePath?.split('/').pop() || 'image'
      out += `- [Image: ${fileName}]\n`
      if (node.data?.content?.trim()) {
        out += `  ${node.data.content.trim()}\n`
      }
    } else if (node.data?.content?.trim()) {
      // For feature nodes with priority
      let tag = ''
      if (node.type === 'feature' && node.data?.metadata?.priority) {
        tag = ` [${node.data.metadata.priority}]`
      }
      out += `- ${node.data.content.trim()}${tag}\n`
    }
  })

  return out
}

export function buildFullContext(projectName: string, sections: any[], nodes: any[]): string {
  let out = `== PROJECT: ${projectName} ==\n\n`

  sections.forEach(section => {
    const sectionContext = buildSectionContext(section, nodes)
    if (sectionContext) {
      out += sectionContext + '\n'
    }
  })

  // Find the most recently added or most recent roadmap node
  let recentNode = ''
  
  const roadmapNodes = nodes.filter(n => n.type === 'roadmap' && n.data?.content?.trim())
  if (roadmapNodes.length > 0) {
    recentNode = roadmapNodes[roadmapNodes.length - 1].data.content.trim()
  } else {
    // Fallback to the last non-empty node
    const contentNodes = nodes.filter(n => n.type !== 'section' && n.type !== 'inspo' && n.data?.content?.trim())
    if (contentNodes.length > 0) {
      recentNode = contentNodes[contentNodes.length - 1].data.content.trim()
    }
  }

  if (recentNode) {
    out += `I'm about to work on: ${recentNode}. Help me continue.\n`
  }

  return out
}
