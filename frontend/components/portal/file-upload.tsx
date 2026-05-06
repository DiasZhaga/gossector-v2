'use client'

import { useCallback, useState } from 'react'
import { Upload, X, FileIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface FileUploadProps {
  onFileSelect: (file: File) => void | Promise<void>
  isUploading?: boolean
  accept?: string
  className?: string
}

export function FileUpload({
  onFileSelect,
  isUploading,
  accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png',
  className,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const file = e.dataTransfer.files[0]
        setSelectedFile(file)
        onFileSelect(file)
      }
    },
    [onFileSelect]
  )

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0]
        setSelectedFile(file)
        onFileSelect(file)
      }
    },
    [onFileSelect]
  )

  const clearFile = useCallback(() => {
    setSelectedFile(null)
  }, [])

  return (
    <div className={cn('space-y-2', className)}>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
          dragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50',
          isUploading && 'pointer-events-none opacity-50'
        )}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="absolute inset-0 cursor-pointer opacity-0"
          disabled={isUploading}
        />
        <Upload className="mb-2 size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Перетащите файл сюда или{' '}
          <span className="font-medium text-primary">выберите</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          PDF, DOC, DOCX, JPG, PNG (макс. 10 МБ)
        </p>
      </div>

      {selectedFile && (
        <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2">
          <FileIcon className="size-4 text-muted-foreground" />
          <span className="flex-1 truncate text-sm">{selectedFile.name}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={clearFile}
            disabled={isUploading}
          >
            <X className="size-4" />
            <span className="sr-only">Удалить файл</span>
          </Button>
        </div>
      )}
    </div>
  )
}
