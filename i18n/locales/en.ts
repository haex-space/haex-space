import { deepMerge } from '../deepMerge'
import common from './en/common.json'
import index from './en/index.json'
import download from './en/download.json'
import installMethods from './en/installMethods.json'
import privacy from './en/privacy.json'
import terms from './en/terms.json'
import marketplace from './en/marketplace/index.json'
import authRegister from './en/auth/register.json'
import authLogin from './en/auth/login.json'
import authConfirm from './en/auth/confirm.json'
import authCheckEmail from './en/auth/check-email.json'
import authForgotPassword from './en/auth/forgot-password.json'
import authResetPassword from './en/auth/reset-password.json'
import docsLayout from './en/docsLayout.json'
import developerIndex from './en/developer/index.json'
import developerSettings from './en/developer/settings.json'
import developerExtensions from './en/developer/extensions.json'
import downloadPass from './en/downloadPass.json'

export default defineI18nLocale(() => {
  return deepMerge(
    common,
    index,
    download,
    installMethods,
    privacy,
    terms,
    marketplace,
    authRegister,
    authLogin,
    authConfirm,
    authCheckEmail,
    authForgotPassword,
    authResetPassword,
    docsLayout,
    developerIndex,
    developerSettings,
    developerExtensions,
    downloadPass
  )
})
