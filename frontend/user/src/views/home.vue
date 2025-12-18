<template>
  <div>
    <a-layout>
      <a-layout-sider width="200" style="background: #fff" breakpoint="sm" collapsed-width="0">
        <a-menu
          mode="inline"
          :style="{ height: '100%', borderRight: 0 }"
          @click="handleClick"
          :openKeys="openKeys"
        >
          <a-menu-item key="welcome">
            <HomeOutlined />
            <span>欢迎</span>
          </a-menu-item>
          <a-sub-menu v-for="item in level1" :key="item.id">
            <template v-slot:title>
              <span><BookOutlined />{{ item.name }}</span>
            </template>
            <a-menu-item v-for="child in item.children" :key="child.id">
              <span><ReadOutlined />{{ child.name }}</span>
            </a-menu-item>
          </a-sub-menu>
          <a-menu-item key="tip" :disabled="true">
            <span>以上菜单在分类管理配置</span>
          </a-menu-item>
        </a-menu>
      </a-layout-sider>
      <a-layout style="padding: 0 24px 24px">
        <a-layout-content
          :style="{ background: '#fff', padding: '24px', margin: 0, minHeight: '280px' }"
        >
          <div class="welcome" v-show="isShowWelcome">
            <the-welcome />
          </div>
          <a-list
            v-show="!isShowWelcome"
            item-layout="vertical"
            size="large"
            :data-source="ebooks"
            :grid="{ gutter: 45, xs: 1, md: 2, xl: 3 }"
          >
            <template #renderItem="{ item }">
              <a-list-item key="item.name">
                <template #actions>
                  <span>
                    <component v-bind:is="'FileOutlined'" style="margin-right: 8px" />
                    {{ item.docCount }}
                  </span>
                  <span>
                    <component v-bind:is="'UserOutlined'" style="margin-right: 8px" />
                    {{ item.viewCount }}
                  </span>
                  <span>
                    <component v-bind:is="'LikeOutlined'" style="margin-right: 8px" />
                    {{ item.voteCount }}
                  </span>
                </template>
                <a-list-item-meta :description="item.description">
                  <template #title>
                    <router-link :to="'/doc?ebookId=' + item.id + '&name=' + item.name">
                      {{ item.name }}
                    </router-link>
                  </template>
                  <template #avatar>
                    <img class="cover" :src="getImageUrl(item.cover)" alt="封面" />
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
          </a-list>
        </a-layout-content>
      </a-layout>
    </a-layout>
  </div>
</template>

<script>
import { defineComponent, onMounted, ref } from 'vue'
import axios from 'axios'
import { Tool } from '@/util/tool'
import { message } from 'ant-design-vue'
import TheWelcome from '@/components/the-welcome.vue'
import { HTTP_CODE } from '@/constant/http_code_constant'

export default defineComponent({
  name: 'HomeCom',
  setup() {
    //响应式数据
    const ebooks = ref()
    const isShowWelcome = ref(true)
    let categoryId2 = '0'
    const openKeys = ref()
    //浏览器宽度
    const width = ref()

    const level1 = ref() // 一级分类树，children属性就是二级分类
    let categorys
    /**
     * 查询所有分类
     **/
    const handleQueryCategory = () => {
      axios.get('/category/all').then((response) => {
        const data = response.data
        if (data.code === HTTP_CODE.OK) {
          categorys = data.content

          // 加载完分类后，将侧边栏全部展开
          if (width.value > 500) {
            //浏览器宽度大于500时才展开
            openKeys.value = []
            for (let i = 0; i < categorys.length; i++) {
              openKeys.value.push(categorys[i].id)
            }
          }

          level1.value = []
          //使用递归将数组转为树形结构
          level1.value = Tool.array2Tree(categorys, 0)
        } else {
          message.error(data.content.respMsg)
        }
      })
    }

    const handleClick = (value) => {
      if (value.key === 'welcome') {
        isShowWelcome.value = true
      } else {
        categoryId2 = value.key
        isShowWelcome.value = false
        handleQueryEbook()
      }
    }

    const handleQueryEbook = () => {
      axios
        .get('/ebook/all', {
          params: {
            categoryId2: categoryId2
          }
        })
        .then((response) => {
          const data = response.data
          if (data.code === HTTP_CODE.OK) {
            ebooks.value = data.content
          } else {
            message.error(data.message)
          }
        })
    }

    const getImageUrl = (url) => {
      return import.meta.VUE_APP_SERVER + url
    }

    onMounted(() => {
      //获取浏览器窗口宽度
      width.value = window.innerWidth
      handleQueryCategory()
    })

    return {
      //返回数据
      ebooks,
      isShowWelcome,
      level1,
      handleClick,
      getImageUrl,
      openKeys
    }
  },
  components: {
    TheWelcome
  }
})
</script>

<style>
.cover {
  width: 50px;
  height: 50px;
  line-height: 50px;
  border-radius: 8%;
  margin: 5px 0;
}

/*滚动条整体样式*/
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
  background-color: #f5f5f5;
}
/*滚动条滑块*/
::-webkit-scrollbar-thumb {
  border-radius: 7px;
  background-image: -webkit-gradient(
    linear,
    left bottom,
    left top,
    color-stop(0.44, rgb(122, 153, 217)),
    color-stop(0.72, rgb(73, 125, 189)),
    color-stop(0.86, rgb(28, 58, 148))
  );
}
/*滚动条轨道*/
::-webkit-scrollbar-track {
  -webkit-box-shadow: inset 0 0 6px rgb(0 0 0 / 30%);
  background-color: #f5f5f5;
  border-radius: 7px;
}
</style>
