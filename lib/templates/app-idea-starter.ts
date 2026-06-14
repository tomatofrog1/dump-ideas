import { Node } from '@xyflow/react'

export const appIdeaStarterTemplate = {
  sections: [
    { label: "What I'm building", bounds: { x: 50, y: 50, width: 350, height: 300 } },
    { label: "Who it's for", bounds: { x: 450, y: 50, width: 350, height: 300 } },
    { label: "Problem it solves", bounds: { x: 850, y: 50, width: 350, height: 300 } },
    { label: "Core features", bounds: { x: 50, y: 400, width: 350, height: 300 } },
    { label: "Design vibes", bounds: { x: 450, y: 400, width: 350, height: 300 } },
    { label: "Build roadmap", bounds: { x: 850, y: 400, width: 350, height: 300 } },
    { label: "Brain dump", bounds: { x: 50, y: 750, width: 750, height: 300 } },
  ],
  // These nodes will be assigned parentId matching the created sections by index
  nodes: [
    // What I'm building
    {
      sectionIndex: 0,
      type: 'idea',
      data: { content: "A new kind of project mapping tool that feels like a vibe board." }
    },
    // Who it's for
    {
      sectionIndex: 1,
      type: 'idea',
      data: { content: "Indie hackers and creative developers who hate Jira." }
    },
    // Problem it solves
    {
      sectionIndex: 2,
      type: 'idea',
      data: { content: "Text documents are too boring, and whiteboards are too messy. We need structure with vibes." }
    },
    // Core features
    {
      sectionIndex: 3,
      type: 'feature',
      data: { content: "Infinite canvas with auto-grouping sections", metadata: { priority: "must-have" } }
    },
    {
      sectionIndex: 3,
      type: 'feature',
      data: { content: "AI project summarization and context generation", metadata: { priority: "nice-to-have" } }
    },
    {
      sectionIndex: 3,
      type: 'feature',
      data: { content: "Multiplayer realtime collaboration", metadata: { priority: "later" } }
    },
    // Build roadmap
    {
      sectionIndex: 5,
      type: 'roadmap',
      data: { content: "Phase 1: Basic auth and database schema" }
    },
    {
      sectionIndex: 5,
      type: 'roadmap',
      data: { content: "Phase 2: Custom node types and canvas persistence" }
    },
    {
      sectionIndex: 5,
      type: 'roadmap',
      data: { content: "Phase 3: Context exporting and templates" }
    }
  ]
}
