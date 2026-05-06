'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ArrowLeft, FileIcon } from 'lucide-react'
import { api } from '@/lib/api'
import {
  STATUS_LABELS,
  type ServiceRequest,
  type RequestStatus,
} from '@/lib/types'
import { StatusBadge } from '@/components/portal/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const STATUSES: RequestStatus[] = [
  'submitted',
  'in_review',
  'approved',
  'rejected',
  'completed',
]

export default function OperatorRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [request, setRequest] = useState<ServiceRequest | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [newStatus, setNewStatus] = useState<RequestStatus>('submitted')

  useEffect(() => {
    async function fetchRequest() {
      try {
        const data = await api.operator.getRequest(id)
        setRequest(data)
        setNewStatus(data.status)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки')
      } finally {
        setIsLoading(false)
      }
    }

    void fetchRequest()
  }, [id])

  const handleSave = async () => {
    if (!request) return

    setIsSaving(true)
    setError(null)
    try {
      const updated = await api.operator.updateStatus(request.id, newStatus)
      setRequest(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Загрузка...</div>
      </div>
    )
  }

  if (error && !request) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/operator/dashboard">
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

  if (!request) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/operator/dashboard">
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
            Заявка #{request.id} — пользователь #{request.userId}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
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
                <Label className="text-muted-foreground">Заявитель</Label>
                <p className="mt-1 text-foreground">Пользователь #{request.userId}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Вложений</Label>
                <p className="mt-1 text-foreground">{request.attachments.length}</p>
              </div>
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
            {request.attachments.length > 0 && (
              <div>
                <Label className="text-muted-foreground">Вложения</Label>
                <div className="mt-2 space-y-2">
                  {request.attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2"
                    >
                      <FileIcon className="size-4 text-muted-foreground" />
                      <span className="flex-1 truncate text-sm">{attachment.filename}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Управление обращением</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">Статус</Label>
              <Select value={newStatus} onValueChange={(value: RequestStatus) => setNewStatus(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <p className="text-sm text-muted-foreground">
              В этом MVP оператор обновляет только статус обращения.
            </p>

            <Button onClick={handleSave} disabled={isSaving} className="w-full">
              {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
