import { Nav } from '@/components/nav'
import { Canvas } from '@/components/canvas/canvas'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const supabase = await createClient()

  // Validate the project exists and the user has access
  const { data: project, error } = await supabase
    .from('projects')
    .select('id, name')
    .eq('id', resolvedParams.id)
    .single()

  if (error || !project) {
    notFound()
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Nav />
      {/* Project Header Toolbar Placeholder */}
      <div className="h-12 border-b bg-background/95 flex items-center px-4 shrink-0">
        <h2 className="font-semibold">{project.name}</h2>
      </div>
      <main className="flex-1 relative">
        <Canvas projectId={project.id} projectName={project.name} />
      </main>
    </div>
  )
}
