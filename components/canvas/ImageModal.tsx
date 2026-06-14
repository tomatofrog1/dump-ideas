import { X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'

interface ImageModalProps {
  isOpen: boolean
  onClose: () => void
  imageUrl: string | null
  imageName: string
}

export function ImageModal({ isOpen, onClose, imageUrl, imageName }: ImageModalProps) {
  if (!imageUrl) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[90vw] max-h-[90vh] p-0 overflow-hidden bg-black/90 border-none rounded-xl">
        <DialogTitle className="sr-only">{imageName}</DialogTitle>
        <div className="relative w-full h-full min-h-[50vh] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={imageUrl} 
            alt={imageName} 
            className="max-w-full max-h-[90vh] object-contain" 
          />
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
