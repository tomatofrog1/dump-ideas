import { useState, useRef, useEffect } from 'react'
import { useReactFlow, Handle, Position } from '@xyflow/react'
import { cn } from '@/lib/utils'

export interface BaseNodeData {
  content: string
  typeLabel: string
  icon?: React.ReactNode
  accentColorClass: string
  metadata?: any
}

interface BaseNodeProps {
  id: string
  data: BaseNodeData
  selected?: boolean
  children?: React.ReactNode
  headerAction?: React.ReactNode
}

export function BaseNode({ id, data, selected, children, headerAction }: BaseNodeProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [content, setContent] = useState(data.content || '')
  const { updateNodeData } = useReactFlow()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Start edit on double click
  const handleDoubleClick = () => {
    setIsEditing(true)
  }

  // Focus textarea when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
      // Move cursor to end
      textareaRef.current.setSelectionRange(
        textareaRef.current.value.length,
        textareaRef.current.value.length
      )
    }
  }, [isEditing])

  // Save changes
  const handleSave = () => {
    setIsEditing(false)
    if (content !== data.content) {
      updateNodeData(id, { content })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleSave()
    }
    // Optional: Save on Ctrl+Enter or Cmd+Enter
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSave()
    }
  }

  return (
    <div
      className={cn(
        'w-[250px] min-h-[100px] rounded-lg shadow-sm border bg-card text-card-foreground flex flex-col transition-shadow',
        data.accentColorClass,
        selected ? 'ring-2 ring-ring ring-offset-2 ring-offset-background' : ''
      )}
      onDoubleClick={handleDoubleClick}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-inherit/50 bg-muted/20">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {data.icon}
          {data.typeLabel}
        </div>
        {headerAction && <div>{headerAction}</div>}
      </div>

      {/* Body */}
      <div className="p-3 flex-1 flex flex-col gap-2 relative">
        {isEditing ? (
          <textarea
            ref={textareaRef}
            className="w-full h-full min-h-[80px] bg-transparent border-none resize-none focus:outline-none focus:ring-0 p-0 text-sm"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            placeholder="Type your idea here..."
          />
        ) : (
          <div className="text-sm whitespace-pre-wrap break-words min-h-[80px] cursor-text">
            {content || <span className="text-muted-foreground italic">Double-click to edit</span>}
          </div>
        )}
        {children}
      </div>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-muted-foreground border-none opacity-0 group-hover:opacity-100 transition-opacity" />
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-muted-foreground border-none opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  )
}
