import { useState, useRef, useEffect } from 'react'
import { Image as ImageIcon, Upload, Loader2, Maximize2 } from 'lucide-react'
import { BaseNode } from './BaseNode'
import { NodeProps, useReactFlow } from '@xyflow/react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

export function InspoNode(props: NodeProps) {
  const { updateNodeData } = useReactFlow()
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const metadata = (props.data.metadata as any) || {}
  const projectId = metadata.projectId
  const storagePath = metadata.storagePath

  const supabase = createClient()
  
  const [imageUrl, setImageUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!storagePath) return
    let isMounted = true
    
    // The bucket 'project-assets' is private, so we need a signed URL to view it
    supabase.storage.from('project-assets').createSignedUrl(storagePath, 60 * 60 * 24).then(({ data, error }) => {
      if (error) console.error('Error fetching signed URL:', error)
      if (isMounted && data?.signedUrl) {
        setImageUrl(data.signedUrl)
      }
    })
    
    return () => { isMounted = false }
  }, [storagePath, supabase])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !projectId) return

    setIsUploading(true)

    try {
      // Validate file size (<10MB) and type
      if (file.size > 10 * 1024 * 1024) throw new Error('File too large (max 10MB)')
      
      // We must fetch the userId because the Supabase RLS policy requires:
      // auth.uid()::text = (storage.foldername(name))[1]
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const fileExt = file.name.split('.').pop()
      const fileName = `${crypto.randomUUID()}.${fileExt}`
      // Prepend user.id to satisfy the first folder name check in RLS
      const newStoragePath = `${user.id}/${projectId}/${props.id}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('project-assets')
        .upload(newStoragePath, file)

      if (uploadError) throw uploadError

      // Create an asset record
      await supabase.from('assets').insert({
        project_id: projectId,
        node_id: props.id,
        storage_path: newStoragePath,
        file_name: file.name,
        mime_type: file.type
      })

      // Update node metadata
      updateNodeData(props.id, {
        metadata: { ...metadata, storagePath: newStoragePath }
      })

    } catch (err) {
      console.error('Upload error:', err)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <BaseNode
      {...props}
      data={{
        ...props.data,
        content: props.data.content as string,
        typeLabel: 'Inspo',
        icon: <ImageIcon className="w-3 h-3" />,
        accentColorClass: 'border-l-4 border-l-pink-500 border-t-border border-r-border border-b-border',
      }}
    >
      <div className="mt-2 flex flex-col gap-2">
        {imageUrl ? (
          <div className="relative group rounded-md overflow-hidden bg-muted aspect-video border border-border/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={imageUrl} 
              alt="Inspiration" 
              className="w-full h-full object-cover" 
            />
            {/* Click to open full modal is handled in a global wrapper or we can dispatch an event */}
            <button 
              className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white"
              onClick={() => {
                // Dispatch custom event to be caught by Canvas wrapper to open modal
                window.dispatchEvent(new CustomEvent('open-image-modal', { detail: { url: imageUrl, name: 'Inspiration' } }))
              }}
            >
              <Maximize2 className="w-6 h-6" />
            </button>
          </div>
        ) : (
          <div className="h-20 border-2 border-dashed rounded-md flex items-center justify-center bg-muted/30">
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,.webp"
            />
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
              {isUploading ? 'Uploading...' : 'Add Image'}
            </Button>
          </div>
        )}
      </div>
    </BaseNode>
  )
}
