import { Target } from 'lucide-react'
import { BaseNode } from './BaseNode'
import { NodeProps } from '@xyflow/react'

export function GoalNode(props: NodeProps) {
  return (
    <BaseNode
      {...props}
      data={{
        ...props.data,
        content: props.data.content as string,
        typeLabel: 'Goal',
        icon: <Target className="w-3 h-3" />,
        accentColorClass: 'border-l-4 border-l-purple-500 border-t-border border-r-border border-b-border',
      }}
    />
  )
}
