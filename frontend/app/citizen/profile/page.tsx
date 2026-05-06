'use client'

import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export default function CitizenProfilePage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Профиль</h1>
        <p className="text-muted-foreground">Информация о вашем аккаунте</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Личные данные</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-muted-foreground">ФИО</Label>
              <p className="mt-1 text-foreground">{user.fullName}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Email</Label>
              <p className="mt-1 text-foreground">{user.email}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">ИИН</Label>
              <p className="mt-1 text-foreground">{user.iin}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Дата регистрации</Label>
              <p className="mt-1 text-foreground">
                {format(new Date(user.createdAt), 'd MMMM yyyy', { locale: ru })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Тип аккаунта</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground">Гражданин</p>
        </CardContent>
      </Card>
    </div>
  )
}
