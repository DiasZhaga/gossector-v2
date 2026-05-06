import type {
  Attachment,
  CreateRequestData,
  RegisterData,
  RequestStatus,
  ServiceRequest,
  User,
} from './types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL
const TOKEN_STORAGE_KEY = 'gossector_auth_token'

interface BackendToken {
  access_token: string
  token_type: string
}

interface BackendUser {
  id: number
  full_name: string
  email: string
  iin: string
  role: User['role']
  created_at: string
}

interface BackendAttachment {
  id: number
  filename: string
  stored_path: string
  content_type: string | null
  uploaded_at: string
}

interface BackendServiceRequest {
  id: number
  title: string
  description: string
  status: RequestStatus
  user_id: number
  created_at: string
  updated_at: string
  attachments: BackendAttachment[]
}

function getApiBaseUrl(): string {
  if (!API_BASE_URL) {
    throw new Error('Не задан NEXT_PUBLIC_API_URL')
  }
  return API_BASE_URL.replace(/\/$/, '')
}

function getStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  }
}

export function clearStoredToken() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

export function hasStoredToken() {
  return Boolean(getStoredToken())
}

function mapUser(user: BackendUser): User {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    iin: user.iin,
    role: user.role,
    createdAt: user.created_at,
  }
}

function mapAttachment(attachment: BackendAttachment): Attachment {
  return {
    id: attachment.id,
    filename: attachment.filename,
    storedPath: attachment.stored_path,
    contentType: attachment.content_type,
    uploadedAt: attachment.uploaded_at,
  }
}

function mapRequest(request: BackendServiceRequest): ServiceRequest {
  return {
    id: request.id,
    title: request.title,
    description: request.description,
    status: request.status,
    userId: request.user_id,
    createdAt: request.created_at,
    updatedAt: request.updated_at,
    attachments: request.attachments.map(mapAttachment),
  }
}

async function listOperatorRequests(): Promise<ServiceRequest[]> {
  const response = await request<BackendServiceRequest[]>(
    '/operator/requests',
    {},
    { auth: true }
  )
  return response.map(mapRequest)
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: string }
    if (typeof data.detail === 'string' && data.detail.trim()) {
      return data.detail
    }
  } catch {
    // Ignore parse failures and use fallback below.
  }

  return `Ошибка запроса (${response.status})`
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  options: { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(init.headers)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  if (options.auth) {
    const token = getStoredToken()
    if (!token) {
      throw new Error('Требуется авторизация')
    }
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
  })

  if (!response.ok) {
    throw new Error(await parseError(response))
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const api = {
  auth: {
    async login(email: string, password: string): Promise<string> {
      const response = await request<BackendToken>('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      setStoredToken(response.access_token)
      return response.access_token
    },

    async register(data: RegisterData): Promise<User> {
      const response = await request<BackendUser>('/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: data.fullName,
          email: data.email,
          iin: data.iin,
          password: data.password,
        }),
      })

      return mapUser(response)
    },

    async me(): Promise<User> {
      const response = await request<BackendUser>('/auth/me', {}, { auth: true })
      return mapUser(response)
    },
  },

  requests: {
    async listMy(): Promise<ServiceRequest[]> {
      const response = await request<BackendServiceRequest[]>('/requests/my', {}, { auth: true })
      return response.map(mapRequest)
    },

    async get(id: string | number): Promise<ServiceRequest> {
      const response = await request<BackendServiceRequest>(`/requests/${id}`, {}, { auth: true })
      return mapRequest(response)
    },

    async create(data: CreateRequestData): Promise<ServiceRequest> {
      const response = await request<BackendServiceRequest>(
        '/requests',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        },
        { auth: true }
      )

      return mapRequest(response)
    },

    async uploadAttachment(id: string | number, file: File): Promise<Attachment> {
      const formData = new FormData()
      formData.append('file', file)

      const response = await request<BackendAttachment>(
        `/requests/${id}/attachments`,
        {
          method: 'POST',
          body: formData,
        },
        { auth: true }
      )

      return mapAttachment(response)
    },
  },

  operator: {
    async listRequests(): Promise<ServiceRequest[]> {
      return listOperatorRequests()
    },

    async getRequest(id: string | number): Promise<ServiceRequest> {
      const requests = await listOperatorRequests()
      const requestItem = requests.find((request) => String(request.id) === String(id))
      if (!requestItem) {
        throw new Error('Обращение не найдено')
      }
      return requestItem
    },

    async updateStatus(
      id: string | number,
      status: RequestStatus
    ): Promise<ServiceRequest> {
      const response = await request<BackendServiceRequest>(
        `/operator/requests/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        },
        { auth: true }
      )

      return mapRequest(response)
    },
  },
}
