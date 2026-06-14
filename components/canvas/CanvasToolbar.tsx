import { Plus, Check, Loader2, AlertCircle, Copy } from 'lucide-react'
import { buttonVariants, Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { buildFullContext } from '@/lib/context-export'
import { toast } from 'sonner'
import { Node } from '@xyflow/react'

interface CanvasToolbarProps {
  syncStatus: 'saved' | 'saving' | 'error'
  onAddNode: (type: string) => void
  projectName: string
  nodes: Node[]
  sections: Node[]
}

export function CanvasToolbar({ syncStatus, onAddNode, projectName, nodes, sections }: CanvasToolbarProps) {
  const handleCopyContext = () => {
    const text = buildFullContext(projectName, sections, nodes)
    navigator.clipboard.writeText(text).then(() => {
      toast.success('Project context copied!')
    }).catch(err => {
      console.error('Failed to copy text: ', err)
      toast.error('Failed to copy to clipboard')
    })
  }

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 bg-background border rounded-lg p-1.5 shadow-sm">
      <DropdownMenu>
        <DropdownMenuTrigger className={buttonVariants({ variant: "ghost", size: "sm", className: "h-8 gap-2 px-3 hover:bg-muted" })}>
            <Plus className="w-4 h-4" />
            Add Node
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-48">
          <DropdownMenuItem onClick={() => onAddNode('idea')}>Idea Dump</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAddNode('goal')}>Goal</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAddNode('feature')}>Feature</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAddNode('inspo')}>Inspo</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAddNode('roadmap')}>Roadmap Step</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAddNode('section')}>Section Container</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="w-[1px] h-4 bg-border" />

      <Button variant="ghost" size="sm" className="h-8 gap-2 px-3 text-[#7B5CF5] hover:text-[#6848e0] hover:bg-[#7B5CF5]/10 font-medium" onClick={handleCopyContext}>
        <Copy className="w-4 h-4" />
        Copy full context
      </Button>

      <div className="w-[1px] h-4 bg-border" />

      <div className="flex items-center gap-1.5 text-xs px-2 text-muted-foreground w-20 justify-center">
        {syncStatus === 'saving' && (
          <>
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Saving</span>
          </>
        )}
        {syncStatus === 'saved' && (
          <>
            <Check className="w-3 h-3 text-green-500" />
            <span>Saved</span>
          </>
        )}
        {syncStatus === 'error' && (
          <>
            <AlertCircle className="w-3 h-3 text-red-500" />
            <span>Error</span>
          </>
        )}
      </div>
    </div>
  )
}
