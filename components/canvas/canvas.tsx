'use client'

import { useCallback, useState, useEffect, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
  Node,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useCanvasSync } from './useCanvasSync'
import { CanvasToolbar } from './CanvasToolbar'
import { NodeContextMenu } from './NodeContextMenu'
import { ImageModal } from './ImageModal'

// Node Types
import { IdeaNode } from './nodes/IdeaNode'
import { GoalNode } from './nodes/GoalNode'
import { FeatureNode } from './nodes/FeatureNode'
import { InspoNode } from './nodes/InspoNode'
import { RoadmapNode } from './nodes/RoadmapNode'
import { SectionNode } from './nodes/SectionNode'

const nodeTypes = {
  idea: IdeaNode,
  goal: GoalNode,
  feature: FeatureNode,
  inspo: InspoNode,
  roadmap: RoadmapNode,
  section: SectionNode,
}

interface CanvasProps {
  projectId: string
  projectName: string
}

function CanvasContent({ projectId, projectName }: CanvasProps) {
  const {
    nodes,
    edges,
    isLoading,
    syncStatus,
    setNodes,
    onNodesChange,
    addNode,
    deleteNodes,
    syncNodeData
  } = useCanvasSync(projectId)

  const { screenToFlowPosition } = useReactFlow()
  
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, node: Node } | null>(null)
  const [imageModal, setImageModal] = useState<{ isOpen: boolean, url: string | null, name: string }>({ isOpen: false, url: null, name: '' })

  // Listen for image modal events
  useEffect(() => {
    const handleOpenImage = (e: any) => {
      setImageModal({ isOpen: true, url: e.detail.url, name: e.detail.name })
    }
    window.addEventListener('open-image-modal', handleOpenImage)
    return () => window.removeEventListener('open-image-modal', handleOpenImage)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input/textarea
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return

      if (e.code === 'Space') {
        e.preventDefault()
        // Add Idea node at center of viewport
        const center = screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
        addNode('idea', center)
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        const selectedNodes = nodes.filter(n => n.selected)
        if (selectedNodes.length > 0) {
          deleteNodes(selectedNodes.map(n => n.id))
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [nodes, addNode, deleteNodes, screenToFlowPosition])

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault()
      setContextMenu({ x: event.clientX, y: event.clientY, node })
    },
    []
  )

  const closeContextMenu = () => setContextMenu(null)

  const handleAddNode = (type: string) => {
    const center = screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
    addNode(type, center)
  }

  // Handle Drop on sections (moving nodes into/out of sections)
  // React flow natively supports dropping nodes into parent nodes using `onNodeDragStop` 
  // if `extent="parent"` isn't enforced strictly during drag, but we set extent="parent" when parentId is set.
  // Actually, ReactFlow handles grouping if `node.parentId` is assigned.
  // The user asked for "Nodes can be dragged in and out of sections — update section_id on drop".
  const onNodeDragStop = useCallback((event: any, node: Node) => {
    // Check intersection with any section node
    const sections = nodes.filter(n => n.type === 'section')
    let foundSection = null

    for (const sec of sections) {
      if (
        node.position.x > sec.position.x &&
        node.position.x < sec.position.x + (sec.width || 200) &&
        node.position.y > sec.position.y &&
        node.position.y < sec.position.y + (sec.height || 200)
      ) {
        foundSection = sec
        break
      }
    }

    if (foundSection && node.parentId !== foundSection.id && node.type !== 'section') {
      // Move into section
      setNodes((nds) => nds.map(n => {
        if (n.id === node.id) {
          return {
            ...n,
            parentId: foundSection.id,
            extent: 'parent',
            // Adjust position relative to parent
            position: {
              x: n.position.x - foundSection.position.x,
              y: n.position.y - foundSection.position.y
            }
          }
        }
        return n
      }))
      // Trigger sync
      setTimeout(() => syncNodeData(node.id), 100)
    } else if (!foundSection && node.parentId) {
      // Move out of section
      const parentNode = nodes.find(n => n.id === node.parentId)
      setNodes((nds) => nds.map(n => {
        if (n.id === node.id) {
          return {
            ...n,
            parentId: undefined,
            extent: undefined,
            // Adjust position relative to canvas
            position: parentNode ? {
              x: n.position.x + parentNode.position.x,
              y: n.position.y + parentNode.position.y
            } : n.position
          }
        }
        return n
      }))
      setTimeout(() => syncNodeData(node.id), 100)
    }
  }, [nodes, setNodes, syncNodeData])

  const handleDuplicate = (node: Node) => {
    addNode(node.type || 'idea', { x: node.position.x + 50, y: node.position.y + 50 })
  }

  const handleChangeType = (id: string, newType: string) => {
    setNodes(nds => nds.map(n => {
      if (n.id === id) {
        return { ...n, type: newType }
      }
      return n
    }))
    setTimeout(() => syncNodeData(id), 100)
  }

  const handleMoveToSection = (nodeId: string, sectionId: string | null) => {
    const node = nodes.find(n => n.id === nodeId)
    const newSection = sectionId ? nodes.find(n => n.id === sectionId) : null
    
    if (!node) return

    setNodes(nds => nds.map(n => {
      if (n.id === nodeId) {
        let newPos = { ...n.position }
        // If moving out of a section
        if (!sectionId && n.parentId) {
           const oldSec = nodes.find(s => s.id === n.parentId)
           if (oldSec) {
             newPos = { x: n.position.x + oldSec.position.x, y: n.position.y + oldSec.position.y }
           }
        } 
        // If moving into a section
        else if (sectionId && newSection) {
           // We'll just dump it in the middle of the new section
           newPos = { x: 50, y: 50 }
        }

        return {
          ...n,
          parentId: sectionId || undefined,
          extent: sectionId ? 'parent' : undefined,
          position: newPos
        }
      }
      return n
    }))
    setTimeout(() => syncNodeData(nodeId), 100)
  }

  if (isLoading) {
    return <div className="w-full h-full flex items-center justify-center text-muted-foreground">Loading canvas...</div>
  }

  const sections = nodes.filter(n => n.type === 'section')

  return (
    <div className="w-full h-full bg-background relative">
      <CanvasToolbar 
        syncStatus={syncStatus} 
        onAddNode={handleAddNode} 
        projectName={projectName}
        nodes={nodes}
        sections={sections}
      />
      
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onNodeContextMenu={onNodeContextMenu}
        onNodeDragStop={onNodeDragStop}
        onPaneClick={closeContextMenu}
        nodeTypes={nodeTypes}
        fitView
        colorMode="dark"
        minZoom={0.1}
        maxZoom={2}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#333" />
        <Controls />
      </ReactFlow>

      {contextMenu && (
        <NodeContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          node={contextMenu.node}
          sections={sections}
          onClose={closeContextMenu}
          onDelete={(id) => deleteNodes([id])}
          onDuplicate={handleDuplicate}
          onChangeType={handleChangeType}
          onMoveToSection={handleMoveToSection}
        />
      )}

      <ImageModal 
        isOpen={imageModal.isOpen} 
        imageUrl={imageModal.url} 
        imageName={imageModal.name} 
        onClose={() => setImageModal({ isOpen: false, url: null, name: '' })} 
      />
    </div>
  )
}

export function Canvas(props: CanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasContent {...props} />
    </ReactFlowProvider>
  )
}
