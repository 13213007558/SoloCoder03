export interface Product {
  id: number
  name: string
  category: string
  price: number
  stock: number
  status: 'active' | 'inactive' | 'draft'
  description: string
  images: string[]
  specs: Spec[]
  createdAt: string
  updatedAt: string
}

export interface Spec {
  id?: number
  name: string
  value: string
  price?: number
  stock?: number
}

export interface Category {
  id: number
  name: string
}

export interface ProductListParams {
  page: number
  pageSize: number
  keyword?: string
  category?: string
  status?: string
  sortField?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
