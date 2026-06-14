import { useState, useRef, useEffect } from 'react'
import { NodeProps, useReactFlow, NodeResizer } from '@xyflow/react'
import { Copy } from 'lucide-react'
import { buildSectionContext } from '@/lib/context-export'
import { toast } from 'sonner'

export function SectionNode(props: NodeProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [label, setLabel] = useState((props.data.label as string) || 'Section')
  const { updateNodeData, getNodes } = useReactFlow()
  const inputRef = useRef<HTMLInputElement>(null)

  // Double click label to edit
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
  }

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = () => {
    setIsEditing(false)
    if (label !== props.data.label) {
      updateNodeData(props.id, { label })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      handleSave()
    }
  }

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    const allNodes = getNodes()
    const context = buildSectionContext({ id: props.id, ...props }, allNodes)
    
    if (!context) {
      toast('Add some ideas to this section first', { icon: 'ℹ️' })
      return
    }

    navigator.clipboard.writeText(context).then(() => {
      toast.success('Section copied!')
    }).catch(() => toast.error('Failed to copy'))
  }

  // Define some colors based on index or just static for now
  const colorHash = label.length % 5
  const colors = [
    { border: 'border-slate-500', bg: 'bg-slate-500/5', chip: 'bg-slate-500', text: 'text-white' },
    { border: 'border-blue-500', bg: 'bg-blue-500/5', chip: 'bg-blue-500', text: 'text-white' },
    { border: 'border-purple-500', bg: 'bg-purple-500/5', chip: 'bg-purple-500', text: 'text-white' },
    { border: 'border-teal-500', bg: 'bg-teal-500/5', chip: 'bg-teal-500', text: 'text-white' },
    { border: 'border-pink-500', bg: 'bg-pink-500/5', chip: 'bg-pink-500', text: 'text-white' },
  ]
  const colorTheme = colors[colorHash]

  return (
    <>
      <NodeResizer minWidth={200} minHeight={200} isVisible={props.selected} lineClassName="border-primary" handleClassName="h-3 w-3 bg-primary rounded-sm border-none" />
      <div className={`w-full h-full rounded-xl border-2 border-dashed ${colorTheme.border} ${colorTheme.bg} relative transition-colors group/section`}>
        {/* Label Chip */}
        <div 
          className={`absolute -top-3 left-4 px-3 py-1 rounded-full text-xs font-semibold shadow-sm cursor-pointer ${colorTheme.chip} ${colorTheme.text} flex items-center gap-2 group/chip`}
          onDoubleClick={handleDoubleClick}
        >
          {isEditing ? (
            <input
              ref={inputRef}
              className="bg-transparent border-none outline-none text-inherit font-inherit w-32 p-0 m-0"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
            />
          ) : (
            <>
              <span>{label}</span>
              <button 
                onClick={handleCopy}
                className="opacity-100 md:opacity-0 group-hover/chip:opacity-100 hover:text-white/80 transition-opacity"
                title="Copy section context"
              >
                <Copy className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
        
        {/* Inner drop target area */}
        <div className="w-full h-full p-4" />
      </div>
    </>
  )
}
