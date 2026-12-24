/** The translated tooltips `UiInputPassword` expects from the app */
export function usePasswordLabels() {
  const { t } = useI18n()
  return computed(() => ({
    show: t('common.showPassword'),
    hide: t('common.hidePassword'),
    copy: t('common.copy'),
    copied: t('common.copied'),
  }))
}
