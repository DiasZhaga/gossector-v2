'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ArrowLeft, FileIcon } from 'lucide-react'
import { api } from '@/lib/api'
import type { ServiceRequest } from '@/lib/types'
import { StatusBadge } from '@/components/portal/status-badge'
import { FileUpload } from '@/components/portal/file-upload'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export default function CitizenRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [request, setRequest] = useState<ServiceRequest | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    async function fetchRequest() {
      try {
        const data = await api.requests.get(id)
        setRequest(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки')
      } finally {
        setIsLoading(false)
      }
    }

    void fetchRequest()
  }, [id])

  const handleFileUpload = async (file: File) => {
    if (!request) return

    setIsUploading(true)
    setError(null)
    try {
      const attachment = await api.requests.uploadAttachment(request.id, file)
      setRequest((prev) =>
        prev ? { ...prev, attachments: [...prev.attachments, attachment] } : prev
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки файла')
    } finally {
      setIsUploading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Загрузка...</div>
      </div>
    )
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/citizen/dashboard">
            <ArrowLeft className="size-5" />
            <span className="sr-only">Назад</span>
          </Link>
        </Button>
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">
          {error || 'Обращение не найдено'}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/citizen/dashboard">
            <ArrowLeft className="size-5" />
            <span className="sr-only">Назад</span>
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-foreground">{request.title}</h1>
            <StatusBadge status={request.status} />
          </div>
          <p className="text-muted-foreground">
            Заявка #{request.id} создана{' '}
            {format(new Date(request.createdAt), 'd MMMM yyyy', { locale: ru })}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">{error}</div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Информация об обращении</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Описание</Label>
              <p className="mt-1 text-foreground">{request.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Дата создания</Label>
                <p className="mt-1 text-foreground">
                  {format(new Date(request.createdAt), 'd MMMM yyyy, HH:mm', {
                    locale: ru,
                  })}
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground">Последнее обновление</Label>
                <p className="mt-1 text-foreground">
                  {format(new Date(request.updatedAt), 'd MMMM yyyy, HH:mm', {
                    locale: ru,
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Статус обращения</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-muted-foreground">
              В AI-assisted MVP оператор может обновлять только статус обращения.
            </p>
            <StatusBadge status={request.status} className="w-fit" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Вложения</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {request.attachments.length > 0 && (
            <div className="space-y-2">
              {request.attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="flex items-center gap-2 rounded-lg border bg-muted/50 p-3"
                >
                  <FileIcon className="size-4 text-muted-foreground" />
                  <div className="flex-1 truncate text-sm">
                    <div className="truncate">{attachment.filename}</div>
                    <div className="text-xs text-muted-foreground">
                      Загружен{' '}
                      {format(new Date(attachment.uploadedAt), 'd MMM yyyy, HH:mm', {
                        locale: ru,
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <FileUpload onFileSelect={handleFileUpload} isUploading={isUploading} />
        </CardContent>
      </Card>
    </div>
  )
}
