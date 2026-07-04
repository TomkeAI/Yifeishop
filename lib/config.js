/**
 * 全站配置 —— 集中管理，避免硬编码散落各处
 */

// WhatsApp 号码：优先读环境变量，回退到占位号
// 部署时在 .env.local 设置 NEXT_PUBLIC_WHATSAPP_NUMBER=60XXXXXXXXX
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '60123456789'

// 站点信息
export const SITE = {
  name: 'Malaysia Craft',
  nameZh: '马来西亚手作',
  description: 'Batik 蜡染 · Songket 宋吉锦 · 藤编 · 手工木雕 — 全马配送',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://malaysia-craft.vercel.app',
  locale: 'zh_CN',
  currency: 'MYR',
  currencySymbol: 'RM',
}

// 运费规则
export const SHIPPING = {
  // 到付 / 面议，展示用
  codLabel: '到付 / COD',
  methods: [
    { id: 'jt', label: 'J&T Express', labelMs: 'J&T Express' },
    { id: 'pos', label: 'Pos Laju', labelMs: 'Pos Laju' },
    { id: 'self', label: '面交 / Self-pickup', labelMs: 'Ambil Sendiri' },
  ],
}

// 支持的语言
export const LANGUAGES = [
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ms', label: 'Bahasa', flag: '🇲🇾' },
]

export const DEFAULT_LANGUAGE = 'zh'
