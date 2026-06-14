'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PlusCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'

import { appIdeaStarterTemplate } from '@/lib/templates/app-idea-starter'

export function NewProjectModal() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [template, setTemplate] = useState<'app-idea' | 'blank'>('app-idea')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setIsLoading(true)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: projectData, error } = await supabase
        .from('projects')
        .insert({ name: name.trim(), user_id: user.id })
        .select('id')
        .single()

      if (error) throw error

      let defaultSections: any[] = []
      let newNodes: any[] = []

      if (template === 'app-idea') {
        defaultSections = appIdeaStarterTemplate.sections.map(sec => ({
          project_id: projectData.id,
          label: sec.label,
          bounds: sec.bounds,
        }))
      } else {
        defaultSections = [
          "What I'm building",
          "Who it's for",
          "Problem it solves",
          "Core features",
          "Design vibes",
          "Build roadmap",
          "Brain dump",
        ].map((label, index) => ({
          project_id: projectData.id,
          label,
          bounds: {
            x: 50 + (index % 3) * 400,
            y: 50 + Math.floor(index / 3) * 350,
            width: 350,
            height: 300,
          },
        }))
      }

      const { data: insertedSections, error: sectionsError } = await supabase
        .from('sections')
        .insert(defaultSections)
        .select('id')
      if (sectionsError) throw sectionsError

      if (template === 'app-idea' && insertedSections) {
        newNodes = appIdeaStarterTemplate.nodes.map((node) => ({
          project_id: projectData.id,
          section_id: insertedSections[node.sectionIndex].id,
          type: node.type,
          content: node.data.content,
          metadata: node.data.metadata || {},
          position_x: 50,
          position_y: 50
        }))

        if (newNodes.length > 0) {
          const { error: nodesError } = await supabase.from('nodes').insert(newNodes)
          if (nodesError) throw nodesError
        }
      }

      setOpen(false)
      setName('')
      router.push(`/projects/${projectData.id}`)
    } catch (error) {
      console.error('Error creating project:', error)
      // In a real app, show a toast here
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button className="bg-[#7B5CF5] hover:bg-[#6848e0] text-white gap-2">
          <PlusCircle className="h-4 w-4" />
          New Project
        </Button>
      } />
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Project</DialogTitle>
            <DialogDescription>
              Give your new project a name to get started.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. My Awesome Idea"
                autoFocus
              />
            </div>

            <div className="grid gap-2 mt-2">
              <Label>Starting Point</Label>
              <div className="flex flex-col gap-2">
                <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${template === 'app-idea' ? 'border-[#7B5CF5] bg-[#7B5CF5]/5' : 'border-border hover:bg-muted/50'}`}>
                  <input type="radio" name="template" value="app-idea" checked={template === 'app-idea'} onChange={(e) => setTemplate(e.target.value as any)} className="hidden" />
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${template === 'app-idea' ? 'border-[#7B5CF5]' : 'border-input'}`}>
                    {template === 'app-idea' && <div className="w-2 h-2 rounded-full bg-[#7B5CF5]" />}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">App Idea Starter</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Pre-filled with standard sections and example nodes.</div>
                  </div>
                </label>

                <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${template === 'blank' ? 'border-[#7B5CF5] bg-[#7B5CF5]/5' : 'border-border hover:bg-muted/50'}`}>
                  <input type="radio" name="template" value="blank" checked={template === 'blank'} onChange={(e) => setTemplate(e.target.value as any)} className="hidden" />
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${template === 'blank' ? 'border-[#7B5CF5]' : 'border-input'}`}>
                    {template === 'blank' && <div className="w-2 h-2 rounded-full bg-[#7B5CF5]" />}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">Start Blank</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Just the default empty sections.</div>
                  </div>
                </label>

                {/* TODO: add "Start with AI" option here once Claude API is wired up */}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!name.trim() || isLoading} className="bg-[#7B5CF5] hover:bg-[#6848e0] text-white">
              {isLoading ? 'Creating...' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
