import { Map } from 'lucide-react'
import { BaseNode } from './BaseNode'
import { NodeProps, useReactFlow } from '@xyflow/react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { buttonVariants } from '@/components/ui/button'

export function RoadmapNode(props: NodeProps) {
  const { updateNodeData } = useReactFlow()
  const metadata = (props.data.metadata as any) || {}
  const phase = metadata.phase || 1

  const updatePhase = (newPhase: number) => {
    updateNodeData(props.id, {
      metadata: { ...metadata, phase: newPhase },
    })
  }

  const headerAction = (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({ variant: "ghost", size: "sm", className: "h-6 text-[10px] px-2 rounded-full uppercase tracking-wider font-semibold bg-blue-500/20 text-blue-500 hover:bg-blue-500/30 gap-1" })}
      >
        Phase {phase}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {[1, 2, 3, 4, 5].map((num) => (
          <DropdownMenuItem key={num} onClick={() => updatePhase(num)}>
            Phase {num}
          </DropdownMenuItem>
        ))}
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
        typeLabel: 'Roadmap',
        icon: <Map className="w-3 h-3" />,
        accentColorClass: 'border-l-4 border-l-blue-500 border-t-border border-r-border border-b-border',
      }}
    />
  )
}
