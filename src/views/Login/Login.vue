<template>
  <div :class="prefixCls" class="login-shell">
    <div class="login-shell__content">
      <div class="login-card">
        <div class="login-card__brand">
          <img alt="拓普" class="login-card__logo" src="@/assets/imgs/logo-topu.svg" />
          <h1 class="login-card__title">平湖拓普特种织物 ERP 管理系统</h1>
          <p class="login-card__subtitle">拓普特种织物 · 生产制造执行系统</p>
        </div>

        <div class="login-card__divider"></div>

        <LoginForm class="login-card__form" />

        <p class="login-card__tip">建议使用 Chrome / Edge 浏览器，账号问题请联系管理员</p>
      </div>

      <footer class="login-footer">
        Copyright © {{ year }} 平湖拓普特种织物有限公司 · 保留所有权利
      </footer>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useDesign } from '@/hooks/web/useDesign'

import { LoginForm } from './components'

defineOptions({ name: 'Login' })

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')

const year = new Date().getFullYear()
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-login;

.#{$prefix-cls},
.login-shell {
  position: relative;
  width: 100%;
  min-height: 100%;
  overflow: auto;
  background: var(--ap-bg-page);
}

.login-shell__content {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56px 20px 28px;
}

.login-card {
  width: 100%;
  max-width: 408px;
  margin: auto;
  padding: 48px 40px 36px;
  background-color: var(--ap-bg-card);
  border: 1px solid var(--ap-border);
  border-radius: 18px;
  box-shadow: 0 12px 40px -24px rgba(0, 0, 0, 0.18);

  &__brand {
    text-align: center;
  }

  &__logo {
    width: 44px;
    height: 44px;
    margin: 0 auto 18px;
    display: block;
  }

  &__title {
    margin: 0;
    font-family: var(--ap-font-family);
    font-size: 32px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.02em;
    color: var(--el-text-color-primary);
  }

  &__subtitle {
    margin: 10px 0 0;
    font-size: 14px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }

  &__divider {
    height: 1px;
    margin: 32px 0 26px;
    background-color: var(--ap-border-soft);
  }

  &__form {
    padding: 0;
  }

  &__tip {
    margin: 22px 0 0;
    font-size: 12px;
    line-height: 1.6;
    text-align: center;
    color: var(--el-text-color-secondary);
  }
}

.login-card__form {
  :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  :deep(.el-input__wrapper) {
    height: 46px;
    border-radius: var(--ap-radius-control);
    background-color: var(--ap-bg-card);
    box-shadow: 0 0 0 1px var(--ap-border) inset;

    &:hover {
      box-shadow: 0 0 0 1px var(--el-border-color-hover) inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px var(--ap-color-primary) inset;
    }
  }

  :deep(.el-input__inner) {
    font-size: 14px;
    color: var(--el-text-color-primary);
  }

  :deep(.el-checkbox__label) {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  :deep(.el-button) {
    height: 46px;
    margin-top: 6px;
    border-radius: var(--ap-radius-control);
    font-size: 15px;
    letter-spacing: 2px;
  }

  /* 单色主按钮：登录页不用渐变 */
  :deep(.el-button--primary) {
    background-image: none;
    background-color: var(--ap-color-primary);
    border-color: var(--ap-color-primary);
    box-shadow: none;

    &:hover,
    &:focus {
      background-image: none;
      background-color: var(--ap-color-primary-hover);
      border-color: var(--ap-color-primary-hover);
    }
  }
}

.login-footer {
  margin-top: 28px;
  padding: 0 20px;
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  color: var(--el-text-color-secondary);
}
</style>
