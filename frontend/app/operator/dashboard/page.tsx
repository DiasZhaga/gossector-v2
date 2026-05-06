'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { ServiceRequest, RequestStatus } from '@/lib/types'
import { STATUS_LABELS } from '@/lib/types'
import { RequestCard } from '@/components/portal/request-card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const ALL_STATUSES = 'all'

export default function OperatorDashboard() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<RequestStatus | typeof ALL_STATUSES>(
    ALL_STATUSES
  )

  useEffect(() => {
    async function fetchRequests() {
      try {
        const data = await api.operator.listRequests()
        setRequests(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки')
      } finally {
        setIsLoading(false)
      }
    }

    void fetchRequests()
  }, [])

  const filteredRequests =
    statusFilter === ALL_STATUSES
      ? requests
      : requests.filter((request) => request.status === statusFilter)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Обращения</h1>
          <p className="text-muted-foreground">Управление обращениями граждан</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Фильтр:</span>
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as RequestStatus | typeof ALL_STATUSES)
            }
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Все статусы" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_STATUSES}>Все статусы</SelectItem>
              {(Object.entries(STATUS_LABELS) as [RequestStatus, string][]).map(
                ([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                )
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-muted-foreground">Загрузка...</div>
      ) : error ? (
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">{error}</div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-muted-foreground">
            {statusFilter === ALL_STATUSES
              ? 'Нет обращений'
              : 'Нет обращений с выбранным статусом'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              href={`/operator/requests/${request.id}`}
              showCitizenName
            />
          ))}
        </div>
      )}
    </div>
  )
}
