<template>
  <div>
    <a-layout>
      <a-layout-content
        :style="{ background: '#fff', padding: '24px', margin: 0, minHeight: '280px' }"
      >
        <a-form layout="inline" :model="queryParam">
          <a-form-item>
            <a-button type="primary" @click="add">
              <template #icon><PlusSquareOutlined /></template>
              新增
            </a-button>
          </a-form-item>
        </a-form>

        <a-table
          v-if="level1.length > 0"
          :columns="columns"
          :row-key="(record) => record.id"
          :data-source="level1"
          :loading="loading"
          :pagination="false"
          :defaultExpandAllRows="true"
        >
          <template v-slot:action="{ record }">
            <a-space size="small">
              <a-button type="primary" @click="edit(record)">
                <template #icon><EditOutlined /></template>
                编辑
              </a-button>
              <a-popconfirm
                title="确认删除分类?"
                ok-text="是"
                cancel-text="否"
                @confirm="handleDelete(record.id)"
              >
                <a-button type="danger">
                  <template #icon><DeleteOutlined /></template>
                  删除
                </a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </a-table>
      </a-layout-content>
    </a-layout>
    <a-modal
      title="分类表单"
      v-model:visible="modalVisible"
      :confirm-loading="modalLoading"
      @ok="handleModalOk"
    >
      <a-form :model="category" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <a-form-item label="名称">
          <a-input v-model:value="category.name" />
        </a-form-item>
        <a-form-item label="父类">
          <a-select ref="select" v-model:value="category.parent">
            <a-select-option value="0">无</a-select-option>
            <a-select-option
              v-for="c in level1"
              :key="c.id"
              :value="c.id"
              :disabled="category.id === c.id"
            >
              {{ c.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="顺序">
          <a-input-number
            id="inputNumber"
            v-model:value="category.sort"
            :min="1"
            :max="1000"
            placeholder="顺序"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script>
import { defineComponent, onMounted, ref } from 'vue'
import axios from 'axios'
import { message } from 'ant-design-vue'
import { Tool } from '@/util/tool'

export default defineComponent({
  name: 'AdminCategory',

  setup() {
    const queryParam = ref()
    queryParam.value = {}
    const categorys = ref()
    const loading = ref(false)

    const columns = [
      {
        title: '名称',
        dataIndex: 'name'
      },
      {
        title: '顺序',
        dataIndex: 'sort'
      },
      {
        title: '操作',
        key: 'action',
        slots: { customRender: 'action' }
      }
    ]

    /**
     * 一级分类树，children属性就是二级分类
     * [{
     *   id: "",
     *   name: "",
     *   children: [{
     *     id: "",
     *     name: "",
     *   }]
     * }]
     */
    const level1 = ref() // 一级分类树，children属性就是二级分类
    level1.value = []

    /**
     * 数据查询
     **/
    const handleQuery = () => {
      loading.value = true
      axios.get('/category/all').then((response) => {
        loading.value = false
        const data = response.data
        if (data.code == import.meta.VUE_APP_SUCCESS) {
          categorys.value = data.content

          level1.value = []
          //使用递归将数组转为树形结构
          level1.value = Tool.array2Tree(categorys.value, 0)
        } else {
          message.error(data.content.respMsg)
        }
      })
    }

    //----------表单-----------
    const category = ref({})
    const modalVisible = ref(false)
    const modalLoading = ref(false)

    /**
     * 新增
     */
    const add = () => {
      modalVisible.value = true
      category.value = {}
    }

    /**
     * 编辑
     */
    const edit = (record) => {
      modalVisible.value = true
      //复制当前列的参数
      category.value = Tool.copy(record)
    }

    const handleModalOk = () => {
      modalLoading.value = true
      axios.post('/category/save', category.value).then((response) => {
        modalLoading.value = false
        const data = response.data
        if (data.code == import.meta.VUE_APP_SUCCESS) {
          modalVisible.value = false
          //重新加载列表
          handleQuery()
        } else {
          message.error(data.content.respMsg)
        }
      })
    }

    const handleDelete = (id) => {
      axios.delete('/category/delete/' + id).then((response) => {
        const data = response.data
        if (data.code == import.meta.VUE_APP_SUCCESS) {
          //重新加载列表
          handleQuery()
        } else {
          message.error(data.message)
        }
      })
    }
    onMounted(() => {
      handleQuery()
    })

    return {
      queryParam,
      categorys,
      level1,
      columns,
      loading,
      handleQuery,

      add,
      edit,
      category,
      modalVisible,
      modalLoading,
      handleModalOk,
      handleDelete
    }
  }
})
</script>

<style scoped>
img {
  width: 50px;
  height: 50px;
}
</style>
