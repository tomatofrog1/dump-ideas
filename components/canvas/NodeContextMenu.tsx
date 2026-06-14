import { Copy, Trash, Type, FolderInput } from 'lucide-react'
import { Node } from '@xyflow/react'

interface NodeContextMenuProps {
  x: number
  y: number
  node: Node | null
  sections: Node[]
  onClose: () => void
  onDelete: (id: string) => void
  onDuplicate: (node: Node) => void
  onChangeType: (id: string, newType: string) => void
  onMoveToSection: (nodeId: string, sectionId: string | null) => void
}

export function NodeContextMenu({
  x,
  y,
  node,
  sections,
  onClose,
  onDelete,
  onDuplicate,
  onChangeType,
  onMoveToSection
}: NodeContextMenuProps) {
  if (!node) return null

  // Ensure menu stays within viewport
  const safeX = Math.min(x, typeof window !== 'undefined' ? window.innerWidth - 200 : x)
  const safeY = Math.min(y, typeof window !== 'undefined' ? window.innerHeight - 300 : y)

  return (
    <>
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose} 
        onContextMenu={(e) => { e.preventDefault(); onClose(); }} 
      />
      <div 
        className="fixed z-50 w-48 bg-popover text-popover-foreground rounded-md border shadow-md py-1"
        style={{ top: safeY, left: safeX }}
      >
        <div className="px-2 py-1.5 text-sm font-semibold border-b mb-1 truncate">
          {(node.data.typeLabel as string) || node.type}
        </div>
        
        <button 
          className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted text-left"
          onClick={() => { onDuplicate(node); onClose(); }}
        >
          <Copy className="w-4 h-4" /> Duplicate
        </button>
        
        <div className="relative group">
          <button className="w-full flex items-center justify-between px-3 py-1.5 text-sm hover:bg-muted text-left">
            <span className="flex items-center gap-2"><Type className="w-4 h-4" /> Change Type</span>
            <span className="text-muted-foreground">▶</span>
          </button>
          <div className="absolute left-full top-0 hidden group-hover:block w-32 bg-popover border shadow-md rounded-md py-1 -ml-1">
            {['idea', 'goal', 'feature', 'inspo', 'roadmap'].map(type => (
              <button 
                key={type}
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-muted capitalize"
                onClick={() => { onChangeType(node.id, type); onClose(); }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="relative group">
          <button className="w-full flex items-center justify-between px-3 py-1.5 text-sm hover:bg-muted text-left">
            <span className="flex items-center gap-2"><FolderInput className="w-4 h-4" /> Move to...</span>
            <span className="text-muted-foreground">▶</span>
          </button>
          <div className="absolute left-full top-0 hidden group-hover:block w-40 bg-popover border shadow-md rounded-md py-1 -ml-1 max-h-48 overflow-y-auto">
            <button 
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-muted text-muted-foreground italic"
                onClick={() => { onMoveToSection(node.id, null); onClose(); }}
              >
                None (Canvas)
            </button>
            {sections.map(sec => (
              <button 
                key={sec.id}
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-muted truncate"
                onClick={() => { onMoveToSection(node.id, sec.id); onClose(); }}
              >
                {sec.data.label as string}
              </button>
            ))}
          </div>
        </div>

        <div className="h-px bg-border my-1" />
        
        <button 
          className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-red-500/20 text-red-500 text-left"
          onClick={() => { onDelete(node.id); onClose(); }}
        >
          <Trash className="w-4 h-4" /> Delete
        </button>
      </div>
    </>
  )
}
