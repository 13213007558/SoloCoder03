import type { Product, ProductListParams, PaginatedResponse } from '@/types'
import { mockProducts, categories, productStatusMap } from '@/mock/data'

let products = [...mockProducts]
let nextId = 100

export const productApi = {
  getList: async (params: ProductListParams): Promise<PaginatedResponse<Product>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let filtered = [...products]

    if (params.keyword) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(params.keyword.toLowerCase())
      )
    }

    if (params.category) {
      filtered = filtered.filter(p => p.category === params.category)
    }

    if (params.status) {
      filtered = filtered.filter(p => p.status === params.status)
    }

    if (params.sortField) {
      filtered.sort((a, b) => {
        let aVal: string | number = a[params.sortField as keyof Product] as string | number
        let bVal: string | number = b[params.sortField as keyof Product] as string | number

        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase()
          bVal = (bVal as string).toLowerCase()
        }

        if (params.sortOrder === 'asc') {
          return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        }
        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0
      })
    }

    const start = (params.page - 1) * params.pageSize
    const end = start + params.pageSize
    const list = filtered.slice(start, end)

    return {
      list,
      total: filtered.length,
      page: params.page,
      pageSize: params.pageSize
    }
  },

  getById: async (id: number): Promise<Product | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 200))
    return products.find(p => p.id === id)
  },

  create: async (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const newProduct: Product = {
      ...data,
      id: nextId++,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    products.unshift(newProduct)
    return newProduct
  },

  update: async (id: number, data: Partial<Product>): Promise<Product | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const index = products.findIndex(p => p.id === id)
    if (index !== -1) {
      products[index] = {
        ...products[index],
        ...data,
        updatedAt: new Date().toISOString()
      }
      return products[index]
    }
    return undefined
  },

  delete: async (id: number): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const index = products.findIndex(p => p.id === id)
    if (index !== -1) {
      products.splice(index, 1)
      return true
    }
    return false
  },

  getCategories: async () => {
    await new Promise(resolve => setTimeout(resolve, 100))
    return categories
  },

  getStatusMap: () => productStatusMap
}
