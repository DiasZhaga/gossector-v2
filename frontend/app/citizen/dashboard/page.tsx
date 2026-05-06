'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { ServiceRequest } from '@/lib/types'
import { RequestCard } from '@/components/portal/request-card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default function CitizenDashboard() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchRequests() {
      try {
        const data = await api.requests.listMy()
        setRequests(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки')
      } finally {
        setIsLoading(false)
      }
    }

    void fetchRequests()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Мои обращения</h1>
          <p className="text-muted-foreground">
            Просмотр и отслеживание ваших заявок
          </p>
        </div>
        <Button asChild>
          <Link href="/citizen/requests/new">
            <Plus className="size-4" />
            Новое обращение
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-muted-foreground">Загрузка...</div>
      ) : error ? (
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">{error}</div>
      ) : requests.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-muted-foreground">У вас пока нет обращений</p>
          <Button asChild className="mt-4">
            <Link href="/citizen/requests/new">Создать первое обращение</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              href={`/citizen/requests/${request.id}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
