'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  FileText,
  FilePlus,
  User,
  LayoutDashboard,
  Menu,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useState } from 'react'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
}

const citizenNavItems: NavItem[] = [
  {
    href: '/citizen/dashboard',
    label: 'Мои обращения',
    icon: <FileText className="size-5" />,
  },
  {
    href: '/citizen/requests/new',
    label: 'Новое обращение',
    icon: <FilePlus className="size-5" />,
  },
  {
    href: '/citizen/profile',
    label: 'Профиль',
    icon: <User className="size-5" />,
  },
]

const operatorNavItems: NavItem[] = [
  {
    href: '/operator/dashboard',
    label: 'Обращения',
    icon: <LayoutDashboard className="size-5" />,
  },
  {
    href: '/operator/profile',
    label: 'Профиль',
    icon: <User className="size-5" />,
  },
]

interface SidebarProps {
  role: UserRole
}

function NavLinks({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const items = role === 'citizen' ? citizenNavItems : operatorNavItems

  return (
    <>
      {/* Mobile menu button */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed left-4 top-4 z-50 md:hidden"
          >
            <Menu className="size-5" />
            <span className="sr-only">Открыть меню</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="border-b p-4">
            <SheetTitle className="text-left">Госсектор Портал</SheetTitle>
          </SheetHeader>
          <div className="p-4" onClick={() => setOpen(false)}>
            <NavLinks items={items} pathname={pathname} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r bg-sidebar md:block">
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/" className="text-lg font-semibold text-foreground">
            Госсектор Портал
          </Link>
        </div>
        <div className="p-4">
          <NavLinks items={items} pathname={pathname} />
        </div>
      </aside>
    </>
  )
}
