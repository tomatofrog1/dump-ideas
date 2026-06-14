import { Star } from 'lucide-react'
import { BaseNode } from './BaseNode'
import { NodeProps, useReactFlow } from '@xyflow/react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { buttonVariants } from '@/components/ui/button'

export function FeatureNode(props: NodeProps) {
  const { updateNodeData } = useReactFlow()
  const metadata = (props.data.metadata as any) || {}
  const priority = metadata.priority || 'later'

  const updatePriority = (newPriority: string) => {
    updateNodeData(props.id, {
      metadata: { ...metadata, priority: newPriority },
    })
  }

  const priorityColors: Record<string, string> = {
    'must-have': 'bg-red-500/20 text-red-500 hover:bg-red-500/30',
    'nice-to-have': 'bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30',
    later: 'bg-slate-500/20 text-slate-500 hover:bg-slate-500/30',
  }

  const priorityLabels: Record<string, string> = {
    'must-have': 'Must Have',
    'nice-to-have': 'Nice to Have',
    later: 'Later',
  }

  const headerAction = (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({ variant: "ghost", size: "sm", className: `h-6 text-[10px] px-2 rounded-full uppercase tracking-wider font-semibold ${priorityColors[priority]}` })}
      >
        {priorityLabels[priority]}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => updatePriority('must-have')}>Must Have</DropdownMenuItem>
        <DropdownMenuItem onClick={() => updatePriority('nice-to-have')}>Nice to Have</DropdownMenuItem>
        <DropdownMenuItem onClick={() => updatePriority('later')}>Later</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <BaseNode
      {...props}
      headerAction={headerAction}
      data={{
        ...props.data,
        content: props.data.content as string,
        typeLabel: 'Feature',
        icon: <Star className="w-3 h-3" />,
        accentColorClass: 'border-l-4 border-l-teal-500 border-t-border border-r-border border-b-border',
      }}
    />
  )
}
