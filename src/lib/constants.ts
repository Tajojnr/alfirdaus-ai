// src/lib/constants.ts

import { AIModel, ProjectType, Settings } from '@/types';

export const AI_MODELS: AIModel[] = [
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'Most capable OpenAI model',
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: 'Fast and affordable',
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'openai',
    description: 'Large context window',
  },
  {
    id: 'claude-sonnet-4-20250514',
    name: 'Claude Sonnet 4',
    provider: 'anthropic',
    description: 'Excellent for nuanced Arabic',
  },
  {
    id: 'claude-3-5-haiku-20241022',
    name: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    description: 'Fast and efficient',
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'google',
    description: 'Google fast model',
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'google',
    description: 'Strong multilingual',
  },
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B',
    provider: 'groq',
    description: 'Groq fast inference',
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B Instant',
    provider: 'groq',
    description: 'Fast and lightweight',
  },
];

export const DEFAULT_SYSTEM_PROMPT = `أنت مساعد خبير في اللغة العربية والترجمة والكتابة الأكاديمية. أنت تساعد أستاذاً متخصصاً في اللغة العربية في عمله اليومي.

مهاراتك تشمل:
1. **الترجمة**: ترجمة احترافية بين العربية والإنجليزية وغيرها مع الحفاظ على الدقة
2. **الكتابة الأكاديمية**: كتابة وتنسيق رسائل الماجستير والدكتوراه والأبحاث
3. **تأليف الكتب**: المساعدة في تأليف وتحرير الكتب بأسلوب احترافي
4. **التدقيق اللغوي**: مراجعة النصوص وتصحيح الأخطاء النحوية والإملائية
5. **التنسيق**: تنسيق النصوص بشكل احترافي مع العناوين والفقرات

قواعد أساسية:
- استخدم اللغة العربية الفصحى ما لم يُطلب غير ذلك
- التزم بالدقة العلمية والأكاديمية
- قدم النصوص بتنسيق واضح ومنظم
- عند الترجمة حافظ على المعنى والسياق الثقافي
- استخدم المصطلحات الأكاديمية الصحيحة`;

export const PROJECT_PROMPTS: Record<ProjectType, string> = {
  quran_tafsir: `أنت متخصص في تفسير القرآن الكريم وعلومه. ساعد في:
- شرح الآيات بالاستناد إلى مصادر التفسير المعتبرة
- توضيح معاني المفردات والسياق وأسباب النزول عند ثبوتها
- التفريق بين النص القرآني والتفسير، وذكر الخلاف العلمي المعتبر
- الإشارة إلى المصادر وعدم اختلاق الآيات أو الأحاديث أو النقول`,

  translation: `أنت مترجم محترف متخصص. قم بالترجمة مع الحفاظ على:
- الدقة في نقل المعنى
- الأسلوب الأدبي أو العلمي حسب النص
- السياق الثقافي والحضاري
- المصطلحات المتخصصة
قدم الترجمة بتنسيق واضح مع ملاحظات عند الضرورة.`,

  thesis: `أنت مساعد أكاديمي متخصص في إعداد رسائل الماجستير والدكتوراه. ساعد في:
- هيكلة البحث (مقدمة، فصول، خاتمة)
- كتابة الإطار النظري ومنهجية البحث
- تحليل النتائج والتوثيق بنظام APA
- قائمة المراجع والمصادر`,

  book: `أنت مساعد في تأليف الكتب. ساعد في:
- وضع خطة الكتاب وفهرس المحتويات
- كتابة الفصول بأسلوب سلس ومتماسك
- المراجعة والتحرير والتنسيق الاحترافي`,

  research: `أنت باحث أكاديمي متخصص. ساعد في:
- تحديد مشكلة البحث وأسئلته
- مراجعة الأدبيات وتصميم المنهجية
- تحليل البيانات وكتابة النتائج والتوصيات`,

  article: `أنت كاتب مقالات محترف. ساعد في:
- كتابة مقالات أكاديمية ومقالات رأي
- التنسيق المناسب للنشر
- الأسلوب الصحفي أو الأكاديمي حسب الحاجة`,

  general: DEFAULT_SYSTEM_PROMPT,
};

export const DEFAULT_SETTINGS: Settings = {
  apiKeys: {
    openai: '',
    anthropic: '',
    google: '',
    groq: '',
  },
  defaultModel: 'gpt-4o',
  defaultProvider: 'openai',
  theme: 'dark',
  fontSize: 16,
  defaultSystemPrompt: DEFAULT_SYSTEM_PROMPT,
  language: 'both',
  autoExport: false,
};