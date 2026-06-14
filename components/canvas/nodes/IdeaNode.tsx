import { Lightbulb } from 'lucide-react'
import { BaseNode } from './BaseNode'
import { NodeProps } from '@xyflow/react'

export function IdeaNode(props: NodeProps) {
  return (
    <BaseNode
      {...props}
      data={{
        ...props.data,
        content: props.data.content as string,
        typeLabel: 'Idea Dump',
        icon: <Lightbulb className="w-3 h-3" />,
        accentColorClass: 'border-l-4 border-l-slate-400 border-t-border border-r-border border-b-border',
      }}
    />
  )
}
