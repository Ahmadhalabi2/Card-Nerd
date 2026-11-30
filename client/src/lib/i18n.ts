/**
 * الترجمة (عربي / إنجليزي).
 *
 * الطريقة: النص العربي والإنجليزي جنب بعض بنفس المكان، بدل ملفات مفاتيح منفصلة:
 *   - جوّا الكومبوننت:  const { t } = usePreferences();   t('تصفّح الألعاب', 'Browse games')
 *   - برّا الكومبوننت (ملفات lib، ثوابت):  tr('مؤكد', 'Confirmed')
 *
 * ⚠️ tr() بيقرا اللغة وقت الاستدعاء، فما تستعمله بثوابت على مستوى الملف (بتنحسب مرة وحدة).
 * حط النصوص جوّا دالة أو جوّا الكومبوننت، متل: const steps = () => [...]
 *
 * بيانات السيرفر (أسماء الألعاب ووصفها والتصنيفات والمقاهي) بتضل متل ما هي.
 */
export type Language = 'ar' | 'en'

const STORAGE_KEY = 'kart-language'

let current: Language = (() => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar'
  } catch {
    return 'ar'
  }
})()

export function getLanguage(): Language {
  return current
}

/** بيستدعيها PreferencesProvider بس، لما تتغيّر اللغة */
export function setLanguage(lang: Language) {
  current = lang
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* تخزين معطّل */
  }
}

/** ترجمة برّا الكومبوننتات */
export function tr(ar: string, en: string): string {
  return current === 'en' ? en : ar
}

/** للأرقام والتواريخ حسب اللغة */
export function locale(): string {
  return current === 'en' ? 'en-US' : 'ar-SY'
}
