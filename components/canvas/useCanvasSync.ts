import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Node,
  Edge,
  applyNodeChanges,
  NodeChange,
} from '@xyflow/react'
import { createClient } from '@/lib/supabase/client'

export function useCanvasSync(projectId: string) {
  const [nodes, setNodes] = useState<Node[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState<'saved' | 'saving' | 'error'>('saved')
  const supabase = createClient()
  
  // Keep track of pending changes for debouncing
  const pendingChangesRef = useRef<Map<string, { type: 'node' | 'section'; data: any }>>(new Map())
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Initial load
  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      try {
        const [nodesRes, sectionsRes] = await Promise.all([
          supabase.from('nodes').select('*').eq('project_id', projectId),
          supabase.from('sections').select('*').eq('project_id', projectId)
        ])

        if (nodesRes.error) throw nodesRes.error
        if (sectionsRes.error) throw sectionsRes.error

        const flowNodes: Node[] = []

        // Format sections as group nodes
        sectionsRes.data.forEach(sec => {
          flowNodes.push({
            id: sec.id,
            type: 'section',
            position: { x: sec.bounds.x, y: sec.bounds.y },
            data: { label: sec.label },
            style: { width: sec.bounds.width, height: sec.bounds.height },
            zIndex: -1 // keep sections in background
          })
        })

        // Format regular nodes
        nodesRes.data.forEach(node => {
          flowNodes.push({
            id: node.id,
            type: node.type,
            position: { x: node.position_x, y: node.position_y },
            data: { content: node.content, metadata: { ...node.metadata, projectId } },
            parentId: node.section_id || undefined,
            extent: node.section_id ? 'parent' : undefined,
          })
        })

        setNodes(flowNodes)
      } catch (err) {
        console.error('Failed to load canvas data:', err)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [projectId])

  // Sync to Supabase
  const flushChanges = useCallback(async () => {
    if (pendingChangesRef.current.size === 0) return

    setSyncStatus('saving')
    const changes = Array.from(pendingChangesRef.current.entries())
    pendingChangesRef.current.clear()

    try {
      const nodesToUpsert = []
      const sectionsToUpsert = []

      for (const [id, change] of changes) {
        if (change.type === 'node') {
          nodesToUpsert.push(change.data)
        } else {
          sectionsToUpsert.push(change.data)
        }
      }

      const promises = []
      if (nodesToUpsert.length > 0) promises.push(supabase.from('nodes').upsert(nodesToUpsert))
      if (sectionsToUpsert.length > 0) promises.push(supabase.from('sections').upsert(sectionsToUpsert))

      const results = await Promise.all(promises)
      const hasError = results.some(r => r.error)

      if (hasError) throw new Error('Some upserts failed')
      setSyncStatus('saved')
    } catch (err) {
      console.error('Failed to sync changes:', err)
      setSyncStatus('error')
    }
  }, [projectId])

  const scheduleSync = useCallback((id: string, type: 'node' | 'section', data: any) => {
    pendingChangesRef.current.set(id, { type, data })
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => flushChanges(), 500)
    setSyncStatus('saving')
  }, [flushChanges])

  // Handle local state changes and queue for sync
  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((nds) => {
      let nextNodes = applyNodeChanges(changes, nds)
      
      // Ensure sections are ALWAYS before other nodes to avoid React Flow Error #005
      // (Parents must appear before children in the array)
      nextNodes.sort((a, b) => {
        if (a.type === 'section' && b.type !== 'section') return -1
        if (a.type !== 'section' && b.type === 'section') return 1
        return 0
      })
      
      // Determine what to sync
      changes.forEach(change => {
        if (change.type === 'position' && !change.dragging) {
          // Drag ended or positioned via api
          const node = nextNodes.find(n => n.id === change.id)
          if (node) {
            if (node.type === 'section') {
              scheduleSync(node.id, 'section', {
                id: node.id,
                project_id: projectId,
                label: node.data.label,
                bounds: { x: node.position.x, y: node.position.y, width: node.width || (node as any).style?.width || 200, height: node.height || (node as any).style?.height || 200 }
              })
            } else {
              scheduleSync(node.id, 'node', {
                id: node.id,
                project_id: projectId,
                type: node.type,
                content: node.data.content,
                position_x: node.position.x,
                position_y: node.position.y,
                section_id: node.parentId || null,
                metadata: node.data.metadata
              })
            }
          }
        }
        
        if (change.type === 'dimensions') {
          const node = nextNodes.find(n => n.id === change.id)
          if (node && node.type === 'section') {
            scheduleSync(node.id, 'section', {
              id: node.id,
              project_id: projectId,
              label: node.data.label,
              bounds: { x: node.position.x, y: node.position.y, width: node.width || change.dimensions?.width, height: node.height || change.dimensions?.height }
            })
          }
        }

        // Deletions are handled by separate delete hook/button
      })

      return nextNodes
    })
  }, [projectId, scheduleSync])

  const addNode = useCallback(async (type: string, position: { x: number, y: number }) => {
    setSyncStatus('saving')
    
    if (type === 'section') {
      const newSection = {
        project_id: projectId,
        label: 'New Section',
        bounds: { x: position.x, y: position.y, width: 400, height: 300 }
      }
      
      const { data, error } = await supabase.from('sections').insert(newSection).select('id').single()
      
      if (error) {
        console.error('Failed to create section:', error)
        setSyncStatus('error')
        return
      }

      setNodes(nds => [{
        id: data.id,
        type: 'section',
        position,
        data: { label: 'New Section' },
        style: { width: 400, height: 300 },
        zIndex: -1
      }, ...nds])
      setSyncStatus('saved')
      return data.id
    }

    // Regular nodes
    const newNode = {
      project_id: projectId,
      type,
      content: '',
      position_x: position.x,
      position_y: position.y,
      metadata: { projectId }
    }

    const { data, error } = await supabase.from('nodes').insert(newNode).select('id').single()
    
    if (error) {
      console.error('Failed to create node:', error)
      setSyncStatus('error')
      return
    }

    setNodes(nds => [...nds, {
      id: data.id,
      type,
      position,
      data: { content: '', metadata: { projectId } }
    }])
    setSyncStatus('saved')
    
    return data.id
  }, [projectId])

  // Custom function to delete nodes
  const deleteNodes = useCallback(async (nodeIds: string[]) => {
    const sections = nodes.filter(n => nodeIds.includes(n.id) && n.type === 'section').map(n => n.id)
    const regularNodes = nodes.filter(n => nodeIds.includes(n.id) && n.type !== 'section').map(n => n.id)

    setSyncStatus('saving')
    
    const promises = []
    if (sections.length > 0) promises.push(supabase.from('sections').delete().in('id', sections))
    if (regularNodes.length > 0) promises.push(supabase.from('nodes').delete().in('id', regularNodes))
    
    await Promise.all(promises)
    
    setNodes(nds => nds.filter(n => !nodeIds.includes(n.id)))
    setSyncStatus('saved')
  }, [nodes])

  // Catch data updates (content, label, metadata edits) from custom nodes via updateNodeData
  // Since we don't get these in onNodesChange natively, we have an effect watching nodes for deep changes
  // Or better, we can intercept them, but since we are replacing nodes array we can just check if data changed.
  // Actually, React Flow fires a `replace` change type or we can manually sync. 
  // Let's expose an `updateNode` function to be safe.
  const syncNodeData = useCallback((id: string) => {
    setNodes(currentNodes => {
      const node = currentNodes.find(n => n.id === id)
      if (node) {
        if (node.type === 'section') {
           scheduleSync(node.id, 'section', {
              id: node.id,
              project_id: projectId,
              label: node.data.label,
              bounds: { x: node.position.x, y: node.position.y, width: node.width || (node as any).style?.width || 200, height: node.height || (node as any).style?.height || 200 }
            })
        } else {
           scheduleSync(node.id, 'node', {
              id: node.id,
              project_id: projectId,
              type: node.type,
              content: node.data.content,
              position_x: node.position.x,
              position_y: node.position.y,
              section_id: node.parentId || null,
              metadata: node.data.metadata
            })
        }
      }
      return currentNodes
    })
  }, [projectId, scheduleSync])

  return {
    nodes,
    edges,
    isLoading,
    syncStatus,
    setNodes,
    setEdges,
    onNodesChange,
    addNode,
    deleteNodes,
    syncNodeData
  }
}
