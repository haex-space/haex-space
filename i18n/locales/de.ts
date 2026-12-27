import { deepMerge } from '../deepMerge'
import common from './de/common.json'
import index from './de/index.json'
import download from './de/download.json'
import installMethods from './de/installMethods.json'
import privacy from './de/privacy.json'
import terms from './de/terms.json'
import marketplace from './de/marketplace/index.json'
import authRegister from './de/auth/register.json'
import authLogin from './de/auth/login.json'
import authConfirm from './de/auth/confirm.json'
import authCheckEmail from './de/auth/check-email.json'
import authForgotPassword from './de/auth/forgot-password.json'
import authResetPassword from './de/auth/reset-password.json'
import docsLayout from './de/docsLayout.json'
import developerIndex from './de/developer/index.json'
import developerSettings from './de/developer/settings.json'
import developerExtensions from './de/developer/extensions.json'
import downloadPass from './de/downloadPass.json'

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
