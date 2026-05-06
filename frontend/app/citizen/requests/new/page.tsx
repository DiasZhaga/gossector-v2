'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const requestSchema = z.object({
  title: z.string().min(5, 'Заголовок должен содержать минимум 5 символов'),
  description: z.string().min(20, 'Описание должно содержать минимум 20 символов'),
})

type RequestFormData = z.infer<typeof requestSchema>

export default function NewRequestPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
  })

  const onSubmit = async (data: RequestFormData) => {
    setError(null)
    setIsSubmitting(true)
    try {
      const request = await api.requests.create(data)
      router.push(`/citizen/requests/${request.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания обращения')
    } finally {
      setIsSubmitting(false)
    }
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
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Новое обращение</h1>
          <p className="text-muted-foreground">Заполните форму для подачи заявки</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Данные обращения</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Заголовок</Label>
              <Input
                id="title"
                placeholder="Кратко опишите суть обращения"
                {...register('title')}
                aria-invalid={!!errors.title}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea
                id="description"
                placeholder="Подробно опишите вашу просьбу или вопрос..."
                rows={6}
                {...register('description')}
                aria-invalid={!!errors.description}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Отправка...' : 'Отправить обращение'}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/citizen/dashboard">Отмена</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
