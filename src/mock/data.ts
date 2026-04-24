import type { Product, Category } from '@/types'

export const categories: Category[] = [
  { id: 1, name: '电子产品' },
  { id: 2, name: '服装服饰' },
  { id: 3, name: '食品饮料' },
  { id: 4, name: '家居用品' },
  { id: 5, name: '美妆护肤' },
  { id: 6, name: '运动户外' }
]

export const productStatusMap = {
  active: { label: '上架中', type: 'success' },
  inactive: { label: '已下架', type: 'info' },
  draft: { label: '草稿', type: 'warning' }
}

const generateProducts = (): Product[] => {
  const productNames = [
    'iPhone 15 Pro Max', 'MacBook Pro 14寸', 'AirPods Pro 2',
    '夏季纯棉T恤', '时尚牛仔裤', '运动休闲鞋',
    '进口咖啡豆', '有机绿茶', '进口红酒',
    '智能台灯', '空气净化器', '智能门锁',
    '保湿面霜', '防晒霜', '口红套装',
    '跑步鞋', '瑜伽垫', '登山背包'
  ]

  const products: Product[] = []

  for (let i = 1; i <= 50; i++) {
    const categoryIndex = Math.floor((i - 1) / 3) % categories.length
    const statusIndex = i % 3

    products.push({
      id: i,
      name: productNames[(i - 1) % productNames.length] + ` #${i}`,
      category: categories[categoryIndex].name,
      price: Math.floor(Math.random() * 10000) + 100,
      stock: Math.floor(Math.random() * 1000),
      status: ['active', 'inactive', 'draft'][statusIndex] as Product['status'],
      description: `这是${productNames[(i - 1) % productNames.length]}的详细描述，商品品质优良，值得购买。`,
      images: [
        `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(`product photography of ${productNames[(i - 1) % productNames.length]}, white background, professional studio lighting`)}&image_size=square`,
        `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(`product photography of ${productNames[(i - 1) % productNames.length]}, lifestyle shot, natural lighting`)}&image_size=square`
      ],
      specs: [
        { id: 1, name: '颜色', value: '黑色', price: 0, stock: 100 },
        { id: 2, name: '颜色', value: '白色', price: 50, stock: 80 }
      ],
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    })
  }

  return products
}

export const mockProducts = generateProducts()
