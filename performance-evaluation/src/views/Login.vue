<template>
  <div class="login-container">
    <div class="login-bg">
      <div class="login-card-wrapper">
        <el-card class="login-card" shadow="hover">
          <template #header>
            <div class="login-header">
              <div class="login-icon"><el-icon :size="48" color="#fff"><DocumentChecked /></el-icon></div>
              <h2 class="login-title">高校教师岗位工作业绩积分测算系统</h2>
              <p class="login-subtitle">西安建筑科技大学 · 资源工程学院</p>
            </div>
          </template>
          <el-form :model="form" label-width="0" class="login-form">
            <el-form-item>
              <el-input v-model="form.username" size="large" placeholder="选择测试账号">
                <template #prefix><el-icon><User /></el-icon></template>
                <template #append>
                  <el-select v-model="form.username" style="width: 140px">
                    <el-option label="张老师（教师）" value="张老师" />
                    <el-option label="李老师（审核人）" value="李老师" />
                    <el-option label="王老师（管理员）" value="王老师" />
                  </el-select>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item>
              <el-input v-model="form.password" type="password" size="large" placeholder="密码：123456" show-password>
                <template #prefix><el-icon><Lock /></el-icon></template>
              </el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" style="width:100%" :icon="Right" @click="handleLogin">立即登录</el-button>
            </el-form-item>
          </el-form>
          <el-divider>测试账号说明</el-divider>
          <div class="login-tips">
            <div class="tip-item"><el-tag size="small" type="primary">教师端</el-tag> 填报积分、实时计算</div>
            <div class="tip-item"><el-tag size="small" type="success">审核端</el-tag> 查看申请、通过/驳回</div>
            <div class="tip-item"><el-tag size="small" type="warning">管理端</el-tag> 配置标准表、字段权限</div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { login } from '../api/mock'
import { ElMessage } from 'element-plus'
import { DocumentChecked, User, Lock, Right } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const form = reactive({ username: '张老师', password: '123456' })

async function handleLogin() {
  try {
    const res = await login(form.username, form.password)
    userStore.setLogin(res.userInfo, res.token)
    ElMessage.success('登录成功')
    if (res.userInfo.role === 'teacher') router.push('/teacher')
    else if (res.userInfo.role === 'reviewer') router.push('/reviewer')
    else router.push('/admin')
  } catch (e: any) {
    ElMessage.error(e.message || '登录失败')
  }
}
</script>

<style scoped>
.login-container { width: 100%; height: 100%; }
.login-bg {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a5fb4 0%, #3584e4 50%, #62a0ea 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-card-wrapper {
  animation: fadeInUp 0.6s ease-out;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
.login-card {
  width: 460px;
  border-radius: 16px;
  overflow: hidden;
}
.login-card :deep(.el-card__header) {
  background: linear-gradient(135deg, #1a5fb4 0%, #3584e4 100%);
  padding: 32px 24px;
  text-align: center;
  border-bottom: none;
}
.login-header {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.login-icon {
  width: 72px;
  height: 72px;
  background: rgba(255,255,255,0.15);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  backdrop-filter: blur(4px);
}
.login-title {
  margin: 0 0 8px 0;
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}
.login-subtitle {
  margin: 0;
  color: rgba(255,255,255,0.8);
  font-size: 14px;
}
.login-form {
  padding: 8px 0;
}
.login-tips {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.tip-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #606266;
}
</style>
