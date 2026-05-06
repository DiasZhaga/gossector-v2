export type RequestStatus =
  | 'submitted'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'completed'

export type UserRole = 'citizen' | 'operator'

export interface User {
  id: number
  fullName: string
  email: string
  iin: string
  role: UserRole
  createdAt: string
}

export interface Attachment {
  id: number
  filename: string
  storedPath: string
  contentType: string | null
  uploadedAt: string
}

export interface ServiceRequest {
  id: number
  title: string
  description: string
  status: RequestStatus
  userId: number
  createdAt: string
  updatedAt: string
  attachments: Attachment[]
}

export interface RegisterData {
  fullName: string
  email: string
  iin: string
  password: string
}

export interface CreateRequestData {
  title: string
  description: string
}

export const STATUS_LABELS: Record<RequestStatus, string> = {
  submitted: 'Подана',
  in_review: 'На рассмотрении',
  approved: 'Одобрена',
  rejected: 'Отклонена',
  completed: 'Завершена',
}
