<template>
  <div class="product-add">
    <el-card class="page-header-card">
      <div class="page-header">
        <el-button text @click="handleBack">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h2 class="page-title">{{ isEdit ? '编辑商品' : '发布商品' }}</h2>
      </div>
    </el-card>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      v-loading="loading"
    >
      <el-card class="form-card">
        <template #header>
          <div class="card-header">
            <el-icon><InfoFilled /></el-icon>
            <span>基础信息</span>
          </div>
        </template>

        <el-form-item label="商品名称" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入商品名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="商品分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择分类" style="width: 200px">
            <el-option
              v-for="item in categories"
              :key="item.id"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="商品价格" prop="price">
              <el-input-number
                v-model="form.price"
                :min="0"
                :precision="2"
                :step="10"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="库存数量" prop="stock">
              <el-input-number
                v-model="form.stock"
                :min="0"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="商品状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="active">上架</el-radio>
                <el-radio value="inactive">下架</el-radio>
                <el-radio value="draft">草稿</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入商品描述"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>
      </el-card>

      <el-card class="form-card">
        <template #header>
          <div class="card-header">
            <el-icon><Picture /></el-icon>
            <span>商品图片</span>
          </div>
        </template>

        <el-form-item label="主图">
          <el-upload
            v-model:file-list="imageFileList"
            list-type="picture-card"
            :auto-upload="false"
            :limit="5"
            :on-change="handleImageChange"
            :on-preview="handleImagePreview"
            :on-remove="handleImageRemove"
            :on-exceed="handleExceed"
            accept="image/jpeg,image/jpg,image/png,image/gif"
            :before-upload="beforeUpload"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">
            <el-text type="info">最多上传5张图片，支持jpg、png格式，单张不超过5MB</el-text>
          </div>
        </el-form-item>

        <el-dialog v-model="previewVisible" title="图片预览">
          <img w-full :src="previewImageUrl" alt="Preview" />
        </el-dialog>
      </el-card>

      <el-card class="form-card">
        <template #header>
          <div class="card-header">
            <el-icon><Grid /></el-icon>
            <span>规格信息</span>
            <el-button type="primary" link @click="addSpec">
              <el-icon><Plus /></el-icon>
              添加规格
            </el-button>
          </div>
        </template>

        <el-table :data="form.specs" style="width: 100%">
          <el-table-column label="规格名称" min-width="150">
            <template #default="{ row, $index }">
              <el-input v-model="row.name" placeholder="如：颜色、尺寸" />
            </template>
          </el-table-column>
          <el-table-column label="规格值" min-width="150">
            <template #default="{ row }">
              <el-input v-model="row.value" placeholder="如：红色、XL" />
            </template>
          </el-table-column>
          <el-table-column label="加价" width="180">
            <template #default="{ row }">
              <el-input-number
                v-model="row.price"
                :min="0"
                :precision="2"
                controls-position="right"
                class="spec-input-number"
              />
            </template>
          </el-table-column>
          <el-table-column label="库存" min-width="150">
            <template #default="{ row }">
              <el-input-number
                v-model="row.stock"
                :min="0"
                controls-position="right"
                class="spec-input-number"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" text @click="removeSpec($index)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-empty v-if="form.specs.length === 0" description="暂无规格，请点击上方按钮添加" />
      </el-card>

      <el-card class="form-card">
        <div class="submit-actions">
          <el-button size="large" @click="handleBack">取消</el-button>
          <el-button size="large" @click="handleSaveDraft">保存草稿</el-button>
          <el-button type="primary" size="large" @click="handleSubmit">
            {{ isEdit ? '保存修改' : '立即发布' }}
          </el-button>
        </div>
      </el-card>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type UploadFile, type UploadUserFile, type FormInstance, type FormRules } from 'element-plus'
import { productApi } from '@/api/product'
import type { Product, Spec, Category } from '@/types'

const router = useRouter()
const route = useRoute()

const formRef = ref<FormInstance>()
const loading = ref(false)
const categories = ref<Category[]>([])
const imageFileList = ref<UploadUserFile[]>([])
const previewVisible = ref(false)
const previewImageUrl = ref('')

const isEdit = computed(() => !!route.params.id)
const productId = computed(() => Number(route.params.id))

const form = reactive({
  name: '',
  category: '',
  price: 0,
  stock: 0,
  status: 'active' as Product['status'],
  description: '',
  images: [] as string[],
  specs: [] as Spec[]
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格必须大于等于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存必须大于等于0', trigger: 'blur' }
  ]
}

const fetchCategories = async () => {
  try {
    categories.value = await productApi.getCategories()
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

const fetchProduct = async () => {
  if (!isEdit.value) return

  loading.value = true
  try {
    const product = await productApi.getById(productId.value)
    if (product) {
      form.name = product.name
      form.category = product.category
      form.price = product.price
      form.stock = product.stock
      form.status = product.status
      form.description = product.description
      form.images = product.images
      form.specs = product.specs.map(spec => ({ ...spec }))

      imageFileList.value = product.images.map((url, index) => ({
        name: `image-${index}.jpg`,
        url: url,
        status: 'success'
      } as UploadUserFile))
    } else {
      ElMessage.error('商品不存在')
      router.push('/product/list')
    }
  } catch (error) {
    ElMessage.error('获取商品信息失败')
  } finally {
    loading.value = false
  }
}

const addSpec = () => {
  form.specs.push({
    name: '',
    value: '',
    price: 0,
    stock: 0
  })
}

const removeSpec = (index: number) => {
  form.specs.splice(index, 1)
}

const handleImageChange = (file: UploadFile, fileList: UploadUserFile[]) => {
  const fileWithUrl = fileList.map(f => {
    if (!f.url && f.raw) {
      f.url = URL.createObjectURL(f.raw)
    }
    return f
  })
  imageFileList.value = fileWithUrl
  form.images = fileWithUrl.map(f => f.url || '')
}

const handleImagePreview = (uploadFile: UploadFile) => {
  previewImageUrl.value = uploadFile.url || ''
  previewVisible.value = true
}

const handleImageRemove = (_file: UploadFile, fileList: UploadUserFile[]) => {
  form.images = fileList.map(f => f.url || '')
}

const handleExceed = () => {
  ElMessage.warning('最多只能上传5张图片')
}

const beforeUpload = (file: File) => {
  const fileType = file.type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']
  if (!allowedTypes.includes(fileType)) {
    ElMessage.error('只能上传jpg、png、gif格式的图片')
    return false
  }
  const fileSize = file.size / 1024 / 1024
  if (fileSize > 5) {
    ElMessage.error('图片大小不能超过5MB')
    return false
  }
  return true
}

const handleBack = () => {
  router.push('/product/list')
}

const validateForm = async (): Promise<boolean> => {
  if (!formRef.value) return false
  try {
    await formRef.value.validate()
    return true
  } catch {
    return false
  }
}

const handleSubmit = async () => {
  const valid = await validateForm()
  if (!valid) return

  loading.value = true
  try {
    const productData = {
      name: form.name,
      category: form.category,
      price: form.price,
      stock: form.stock,
      status: form.status,
      description: form.description,
      images: form.images,
      specs: form.specs.filter(spec => spec.name && spec.value)
    }

    if (isEdit.value) {
      await productApi.update(productId.value, productData)
      ElMessage.success('修改成功')
    } else {
      await productApi.create(productData)
      ElMessage.success('发布成功')
    }

    router.push('/product/list')
  } catch (error) {
    ElMessage.error(isEdit.value ? '修改失败' : '发布失败')
  } finally {
    loading.value = false
  }
}

const handleSaveDraft = async () => {
  loading.value = true
  try {
    const productData = {
      name: form.name || '未命名商品',
      category: form.category || categories.value[0]?.name || '',
      price: form.price,
      stock: form.stock,
      status: 'draft' as Product['status'],
      description: form.description,
      images: form.images,
      specs: form.specs.filter(spec => spec.name && spec.value)
    }

    if (isEdit.value) {
      await productApi.update(productId.value, productData)
      ElMessage.success('已保存为草稿')
    } else {
      await productApi.create(productData)
      ElMessage.success('已保存为草稿')
    }

    router.push('/product/list')
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCategories()
  fetchProduct()
})
</script>

<style scoped>
.product-add {
  padding-bottom: 20px;
}

.page-header-card {
  margin-bottom: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 15px;
}

.page-title {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.form-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 8px;
}

.upload-tip {
  margin-top: 10px;
}

.submit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

.spec-input-number {
  width: 100%;
}

.spec-input-number :deep(.el-input__wrapper) {
  padding-right: 24px;
}

.spec-input-number :deep(.el-input-number__decrease),
.spec-input-number :deep(.el-input-number__increase) {
  width: 20px;
}

.form-card :deep(.el-table .cell) {
  overflow: visible;
}

.form-card :deep(.el-table td.el-table__cell) {
  overflow: visible;
}
</style>
