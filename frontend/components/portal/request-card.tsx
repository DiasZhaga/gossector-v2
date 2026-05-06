import Link from 'next/link'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ChevronRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from './status-badge'
import type { ServiceRequest } from '@/lib/types'

interface RequestCardProps {
  request: ServiceRequest
  href: string
  showCitizenName?: boolean
}

export function RequestCard({ request, href, showCitizenName }: RequestCardProps) {
  return (
    <Link href={href}>
      <Card className="transition-shadow hover:shadow-md">
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-3">
              <h3 className="line-clamp-1 font-medium text-foreground">{request.title}</h3>
              <StatusBadge status={request.status} />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span>Заявка #{request.id}</span>
              <span>
                {format(new Date(request.createdAt), 'd MMM yyyy', { locale: ru })}
              </span>
              <span>Вложений: {request.attachments.length}</span>
              {showCitizenName && <span>Пользователь #{request.userId}</span>}
            </div>
          </div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  )
}
