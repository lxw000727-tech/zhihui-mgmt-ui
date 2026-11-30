<template>
  <div :class="prefixCls" class="login-shell">
    <div class="login-shell__mask"></div>

    <div class="login-shell__tools">
      <ThemeSwitch />
    </div>

    <div class="login-shell__content">
      <div class="login-card">
        <div class="login-card__brand">
          <img alt="拓普" class="login-card__logo" src="@/assets/imgs/logo-topu.svg" />
          <h1 class="login-card__title">拓普管理系统</h1>
          <p class="login-card__subtitle">拓普特种织物 · 生产制造执行系统</p>
        </div>

        <div class="login-card__divider"></div>

        <LoginForm class="login-card__form" />

        <p class="login-card__tip">建议使用 Chrome / Edge 浏览器，账号问题请联系管理员</p>
      </div>

      <footer class="login-footer">
        Copyright © {{ year }} 拓普特种织物有限公司 · 保留所有权利
      </footer>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useDesign } from '@/hooks/web/useDesign'
import { ThemeSwitch } from '@/layout/components/ThemeSwitch'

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
  height: 100%;
  overflow: auto;
  background-image: url('@/assets/imgs/login-bg.jpg');
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}

.login-shell__mask {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      115deg,
      rgba(9, 24, 43, 0.9) 0%,
      rgba(9, 24, 43, 0.66) 42%,
      rgba(9, 24, 43, 0.42) 100%
    ),
    radial-gradient(circle at 50% 46%, rgba(0, 0, 0, 0.32) 0%, rgba(0, 0, 0, 0) 62%);
}

.login-shell__tools {
  position: absolute;
  top: 22px;
  right: 26px;
  z-index: 2;
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(4px);
}

.login-shell__content {
  position: relative;
  z-index: 1;
  min-height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px 22px;
}

.login-card {
  width: 100%;
  max-width: 424px;
  margin: auto;
  padding: 44px 40px 30px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.34),
    0 2px 8px rgba(0, 0, 0, 0.08);

  &__brand {
    text-align: center;
  }

  &__logo {
    width: 52px;
    height: 52px;
    margin: 0 auto 16px;
    display: block;
  }

  &__title {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: 1px;
    color: #16233a;
  }

  &__subtitle {
    margin: 8px 0 0;
    font-size: 13px;
    line-height: 1.5;
    letter-spacing: 0.5px;
    color: #7c8a9e;
  }

  &__divider {
    height: 1px;
    margin: 26px 0 22px;
    background-color: #edf0f5;
  }

  &__form {
    padding: 0;
  }

  &__tip {
    margin: 20px 0 0;
    font-size: 12px;
    line-height: 1.6;
    text-align: center;
    color: #a2adbd;
  }
}

.login-card__form {
  :deep(.el-form-item) {
    margin-bottom: 20px;
  }

  :deep(.el-input__wrapper) {
    height: 44px;
    border-radius: 8px;
    background-color: #f7f9fc;
    box-shadow: 0 0 0 1px #e3e8f0 inset;

    &:hover {
      box-shadow: 0 0 0 1px #c8d3e2 inset;
    }

    &.is-focus {
      background-color: #ffffff;
      box-shadow: 0 0 0 1px var(--el-color-primary) inset;
    }
  }

  :deep(.el-input__inner) {
    font-size: 14px;
    color: #16233a;
  }

  :deep(.el-checkbox__label) {
    font-size: 13px;
    color: #6b7a90;
  }

  :deep(.el-button) {
    height: 46px;
    margin-top: 4px;
    border-radius: 8px;
    font-size: 15px;
    letter-spacing: 4px;
  }
}

.login-footer {
  margin-top: 24px;
  padding: 0 20px;
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
}

@media (max-width: 640px) {
  .login-shell__content {
    padding: 28px 16px 18px;
  }

  .login-card {
    padding: 34px 24px 24px;
    border-radius: 14px;
  }

  .login-card__title {
    font-size: 20px;
  }
}
</style>
