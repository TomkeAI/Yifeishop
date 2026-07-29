import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { DEFAULT_LANGUAGE, LANGUAGES } from './config'

const LanguageContext = createContext()

const STORAGE_KEY = 'mc_lang'

// ─── 翻译字典 ────────────────────────────────────────────
const translations = {
  zh: {
    // Nav
    'nav.home': '首页',
    'nav.fashion': '服饰',
    'nav.handicraft': '工艺品',
    'nav.cart': '购物车',
    'nav.orders': '我的订单',
    'nav.privacy': '隐私政策',
    'nav.terms': '服务条款',

    // Home
    'home.hero_title': '马来西亚土著手工艺品批发商',
    'home.hero_subtitle': '我们是砂拉越传统货品批发商，供应各类伊班传统服饰、传统珠饰、配饰与腰链。产品专为契合砂拉越本地民众喜好设计。欢迎实体店商家、线上卖家以及创业者前来批发订购。',
    'home.browse_fashion': '浏览服饰',
    'home.browse_handicraft': '浏览工艺品',
    'home.featured': '精选推荐',
    'home.all_products': '全部商品',
    'home.no_products': '暂无商品',
    'home.search_placeholder': '搜索商品…',
    'home.sort_default': '默认排序',
    'home.sort_price_low': '价格从低到高',
    'home.sort_price_high': '价格从高到低',
    'home.sort_name': '名称排序',
    'home.results': '找到 {count} 件商品',

    // Product
    'product.add_to_cart': '加入购物车',
    'product.added': '已加入',
    'product.whatsapp_inquiry': '直接 WhatsApp 询价',
    'product.in_cart': '购物车中有 {qty} 件',
    'product.out_of_stock': '暂时缺货',
    'product.low_stock': '仅剩 {qty} 件',
    'product.in_stock': '有货',
    'product.all_delivery': '全马配送',
    'product.handmade': '手工制作',
    'product.whatsapp_order': 'WhatsApp 下单',
    'product.category': '分类',
    'product.price': '价格',
    'product.quantity': '数量',
    'product.size': '尺码',
    'product.color': '颜色',
    'product.select_size': '请选择尺码',
    'product.select_color': '请选择颜色',
    'product.related': '相关推荐',
    'product.description': '商品描述',
    'product.specs': '规格参数',
    'product.sku': '商品编号',
    'product.share': '分享',
    'product.back': '返回全部商品',

    // Cart
    'cart.title': '购物车',
    'cart.items': '共 {count} 件商品',
    'cart.subtotal': '商品小计',
    'cart.shipping': '运费',
    'cart.shipping_cod': '到付 / COD',
    'cart.total': '合计',
    'cart.checkout': '通过 WhatsApp 下单',
    'cart.checkout_note': '点击后自动跳转 WhatsApp · 无需注册 · 无需登录',
    'cart.continue_shopping': '继续选购',
    'cart.empty': '购物车是空的',
    'cart.empty_desc': '去逛逛，选几件心水的吧',
    'cart.browse': '浏览商品',
    'cart.remove': '删除',
    'cart.order_sent': '订单已发送',
    'cart.order_sent_desc': '订单信息已通过 WhatsApp 发送给你。',
    'cart.order_sent_desc2': '请在手机上确认收款 → 安排发货。',
    'cart.continue_browsing': '继续浏览商品',
    'cart.order_no': '订单号',
    'cart.fill_info': '收件信息',
    'cart.fill_info_desc': '请填写收件信息，将随订单一并发送至 WhatsApp',
    'cart.name': '姓名',
    'cart.name_placeholder': '收件人姓名',
    'cart.phone': '电话',
    'cart.phone_placeholder': '马来西亚手机号 (如 012-3456789)',
    'cart.address': '收货地址',
    'cart.address_placeholder': '详细收货地址（街道、门牌、邮编、城市、州属）',
    'cart.shipping_method': '运输方式',
    'cart.name_required': '请填写收件人姓名',
    'cart.phone_required': '请填写联系电话',
    'cart.phone_invalid': '电话号码格式不正确',
    'cart.address_required': '请填写收货地址',
    'cart.fill_required': '请完善收件信息后再下单',
    'cart.place_order': '确认下单',

    // Orders
    'orders.title': '我的订单',
    'orders.order_no': '订单号',
    'orders.date': '下单时间',
    'orders.status': '状态',
    'orders.status_pending': '待确认',
    'orders.status_sent': '已发送',
    'orders.items': '商品',
    'orders.total': '总计',
    'orders.empty': '暂无订单',
    'orders.empty_desc': '你还没有下过订单',
    'orders.view_products': '去逛商品',
    'orders.resend': '重新发送 WhatsApp',

    // 404
    '404.title': '页面未找到',
    '404.desc': '你访问的页面不存在或已移除',
    '404.back_home': '返回首页',

    // Footer
    'footer.copyright': 'Yifeishop 马来西亚土著手工艺品批发商',
    'footer.tagline': '砂拉越传统货品批发 · 欢迎批发订购',

    // Common
    'common.loading': '加载中…',
    'common.back': '返回',
    'common.all_products': '全部商品',
    'common.confirm': '确认',
    'common.cancel': '取消',
  },

  en: {
    'nav.home': 'Home',
    'nav.fashion': 'Fashion',
    'nav.handicraft': 'Handicraft',
    'nav.cart': 'Cart',
    'nav.orders': 'My Orders',
    'nav.privacy': 'Privacy Policy',
    'nav.terms': 'Terms of Service',

    'home.hero_title': 'Wholesaler of Malaysian Dayak Handicrafts',
    'home.hero_subtitle': 'We are wholesale supplier of Sarawak traditional goods. We provide various Iban traditional costumes, heritage bead ornaments, accessories and waist chains. Our products are specially designed for local Sarawak taste. We welcome shop owners, online sellers and entrepreneurs for wholesale orders.',
    'home.browse_fashion': 'Browse Fashion',
    'home.browse_handicraft': 'Browse Handicraft',
    'home.featured': 'Featured',
    'home.all_products': 'All Products',
    'home.no_products': 'No products found',
    'home.search_placeholder': 'Search products…',
    'home.sort_default': 'Default',
    'home.sort_price_low': 'Price: Low to High',
    'home.sort_price_high': 'Price: High to Low',
    'home.sort_name': 'Name',
    'home.results': '{count} products found',

    'product.add_to_cart': 'Add to Cart',
    'product.added': 'Added',
    'product.whatsapp_inquiry': 'Inquire via WhatsApp',
    'product.in_cart': '{qty} in cart',
    'product.out_of_stock': 'Out of Stock',
    'product.low_stock': 'Only {qty} left',
    'product.in_stock': 'In Stock',
    'product.all_delivery': 'Nationwide Delivery',
    'product.handmade': 'Handmade',
    'product.whatsapp_order': 'Order via WhatsApp',
    'product.category': 'Category',
    'product.price': 'Price',
    'product.quantity': 'Quantity',
    'product.size': 'Size',
    'product.color': 'Color',
    'product.select_size': 'Select size',
    'product.select_color': 'Select color',
    'product.related': 'You May Also Like',
    'product.description': 'Description',
    'product.specs': 'Specifications',
    'product.sku': 'SKU',
    'product.share': 'Share',
    'product.back': 'Back to All Products',

    'cart.title': 'Shopping Cart',
    'cart.items': '{count} items',
    'cart.subtotal': 'Subtotal',
    'cart.shipping': 'Shipping',
    'cart.shipping_cod': 'COD / Negotiable',
    'cart.total': 'Total',
    'cart.checkout': 'Checkout via WhatsApp',
    'cart.checkout_note': 'Redirects to WhatsApp · No registration needed',
    'cart.continue_shopping': 'Continue Shopping',
    'cart.empty': 'Your cart is empty',
    'cart.empty_desc': 'Browse and pick your favourites',
    'cart.browse': 'Browse Products',
    'cart.remove': 'Remove',
    'cart.order_sent': 'Order Sent',
    'cart.order_sent_desc': 'Your order has been sent via WhatsApp.',
    'cart.order_sent_desc2': 'Please confirm payment → arrange delivery.',
    'cart.continue_browsing': 'Continue Browsing',
    'cart.order_no': 'Order No.',
    'cart.fill_info': 'Shipping Information',
    'cart.fill_info_desc': 'Fill in your details — they will be sent with the order via WhatsApp',
    'cart.name': 'Name',
    'cart.name_placeholder': 'Recipient name',
    'cart.phone': 'Phone',
    'cart.phone_placeholder': 'Malaysian mobile (e.g. 012-3456789)',
    'cart.address': 'Delivery Address',
    'cart.address_placeholder': 'Full address (street, postcode, city, state)',
    'cart.shipping_method': 'Shipping Method',
    'cart.name_required': 'Please enter recipient name',
    'cart.phone_required': 'Please enter phone number',
    'cart.phone_invalid': 'Invalid phone number format',
    'cart.address_required': 'Please enter delivery address',
    'cart.fill_required': 'Please complete shipping info before checkout',
    'cart.place_order': 'Place Order',

    'orders.title': 'My Orders',
    'orders.order_no': 'Order No.',
    'orders.date': 'Date',
    'orders.status': 'Status',
    'orders.status_pending': 'Pending',
    'orders.status_sent': 'Sent',
    'orders.items': 'Items',
    'orders.total': 'Total',
    'orders.empty': 'No orders yet',
    'orders.empty_desc': 'You have not placed any orders',
    'orders.view_products': 'Browse Products',
    'orders.resend': 'Resend WhatsApp',

    '404.title': 'Page Not Found',
    '404.desc': 'The page you are looking for does not exist',
    '404.back_home': 'Back to Home',

    'footer.copyright': 'Yifeishop',
    'footer.tagline': 'Sarawak Traditional Goods Wholesale',

    'common.loading': 'Loading…',
    'common.back': 'Back',
    'common.all_products': 'All Products',
    'common.confirm': 'Confirm',
    'common.cancel': 'Cancel',
  },

  ms: {
    'nav.home': 'Laman Utama',
    'nav.fashion': 'Fesyen',
    'nav.handicraft': 'Kraf Tangan',
    'nav.cart': 'Troli',
    'nav.orders': 'Pesanan Saya',
    'nav.privacy': 'Dasar Privasi',
    'nav.terms': 'Terma Perkhidmatan',

    'home.hero_title': 'Pemborong Kraftangan Orang Asli Malaysia',
    'home.hero_subtitle': 'Kami pembekal borong barangan tradisional Sarawak. Menyediakan pelbagai pilihan pakaian adat Iban, umbai manik tradisional, aksesori serta rantai pinggang. Barangan kami direka khas mengikut cita rasa masyarakat tempatan Sarawak. Kami mengalu-alukan peniaga kedai, peniaga dalam talian dan usahawan untuk membuat pesanan borong.',
    'home.browse_fashion': 'Lihat Fesyen',
    'home.browse_handicraft': 'Lihat Kraf Tangan',
    'home.featured': 'Pilihan',
    'home.all_products': 'Semua Produk',
    'home.no_products': 'Tiada produk dijumpai',
    'home.search_placeholder': 'Cari produk…',
    'home.sort_default': 'Lalai',
    'home.sort_price_low': 'Harga: Rendah ke Tinggi',
    'home.sort_price_high': 'Harga: Tinggi ke Rendah',
    'home.sort_name': 'Nama',
    'home.results': '{count} produk dijumpai',

    'product.add_to_cart': 'Tambah ke Troli',
    'product.added': 'Ditambah',
    'product.whatsapp_inquiry': 'Tanya via WhatsApp',
    'product.in_cart': '{qty} dalam troli',
    'product.out_of_stock': 'Habis Stok',
    'product.low_stock': 'Tinggal {qty} sahaja',
    'product.in_stock': 'Ada Stok',
    'product.all_delivery': 'Penghantaran Seluruh Malaysia',
    'product.handmade': 'Buatan Tangan',
    'product.whatsapp_order': 'Tempah via WhatsApp',
    'product.category': 'Kategori',
    'product.price': 'Harga',
    'product.quantity': 'Kuantiti',
    'product.size': 'Saiz',
    'product.color': 'Warna',
    'product.select_size': 'Pilih saiz',
    'product.select_color': 'Pilih warna',
    'product.related': 'Anda Mungkin Suka',
    'product.description': 'Penerangan',
    'product.specs': 'Spesifikasi',
    'product.sku': 'SKU',
    'product.share': 'Kongsi',
    'product.back': 'Kembali ke Semua Produk',

    'cart.title': 'Troli Beli-belah',
    'cart.items': '{count} item',
    'cart.subtotal': 'Jumlah Kecil',
    'cart.shipping': 'Penghantaran',
    'cart.shipping_cod': 'COD / Boleh runding',
    'cart.total': 'Jumlah',
    'cart.checkout': 'Tempah via WhatsApp',
    'cart.checkout_note': 'Lencong ke WhatsApp · Tiada pendaftaran diperlukan',
    'cart.continue_shopping': 'Terus Membeli-belah',
    'cart.empty': 'Troli anda kosong',
    'cart.empty_desc': 'Lihat dan pilih kegemaran anda',
    'cart.browse': 'Lihat Produk',
    'cart.remove': 'Buang',
    'cart.order_sent': 'Pesanan Dihantar',
    'cart.order_sent_desc': 'Pesanan anda telah dihantar via WhatsApp.',
    'cart.order_sent_desc2': 'Sila sahkan bayaran → susun penghantaran.',
    'cart.continue_browsing': 'Terus Mencari',
    'cart.order_no': 'No. Pesanan',
    'cart.fill_info': 'Maklumat Penghantaran',
    'cart.fill_info_desc': 'Isi maklumat anda — akan dihantar bersama pesanan via WhatsApp',
    'cart.name': 'Nama',
    'cart.name_placeholder': 'Nama penerima',
    'cart.phone': 'Telefon',
    'cart.phone_placeholder': 'No. mudah alih Malaysia (cth. 012-3456789)',
    'cart.address': 'Alamat Penghantaran',
    'cart.address_placeholder': 'Alamat penuh (jalan, poskod, bandar, negeri)',
    'cart.shipping_method': 'Kaedah Penghantaran',
    'cart.name_required': 'Sila masukkan nama penerima',
    'cart.phone_required': 'Sila masukkan nombor telefon',
    'cart.phone_invalid': 'Format nombor telefon tidak sah',
    'cart.address_required': 'Sila masukkan alamat penghantaran',
    'cart.fill_required': 'Sila lengkapkan maklumat penghantaran sebelum tempah',
    'cart.place_order': 'Tempah Sekarang',

    'orders.title': 'Pesanan Saya',
    'orders.order_no': 'No. Pesanan',
    'orders.date': 'Tarikh',
    'orders.status': 'Status',
    'orders.status_pending': 'Menunggu',
    'orders.status_sent': 'Dihantar',
    'orders.items': 'Item',
    'orders.total': 'Jumlah',
    'orders.empty': 'Tiada pesanan lagi',
    'orders.empty_desc': 'Anda belum membuat sebarang pesanan',
    'orders.view_products': 'Lihat Produk',
    'orders.resend': 'Hantar semula WhatsApp',

    '404.title': 'Halaman Tidak Dijumpai',
    '404.desc': 'Halaman yang anda cari tidak wujud',
    '404.back_home': 'Kembali ke Laman Utama',

    'footer.copyright': 'Yifeishop',
    'footer.tagline': 'Borong Barangan Tradisional Sarawak',

    'common.loading': 'Memuatkan…',
    'common.back': 'Kembali',
    'common.all_products': 'Semua Produk',
    'common.confirm': 'Sahkan',
    'common.cancel': 'Batal',
  },
}

// ─── Provider ────────────────────────────────────────────

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(DEFAULT_LANGUAGE)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && translations[saved]) {
        setLang(saved)
      }
    } catch (e) {
      // localStorage not available
    }
    setReady(true)
  }, [])

  const changeLang = useCallback((newLang) => {
    if (!translations[newLang]) return
    setLang(newLang)
    try {
      localStorage.setItem(STORAGE_KEY, newLang)
    } catch (e) {
      // ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = newLang === 'zh' ? 'zh-CN' : newLang
    }
  }, [])

  const t = useCallback(
    (key, params) => {
      const dict = translations[lang] || translations[DEFAULT_LANGUAGE]
      let str = dict[key] || translations[DEFAULT_LANGUAGE][key] || key
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          str = str.replace(`{${k}}`, String(v))
        })
      }
      return str
    },
    [lang]
  )

  // 获取商品名（按当前语言）
  const productName = useCallback(
    (product) => {
      if (lang === 'en' && product.nameEn) return product.nameEn
      if (lang === 'ms' && product.nameMs) return product.nameMs
      return product.name
    },
    [lang]
  )

  // 获取商品描述（按当前语言）
  const productDesc = useCallback(
    (product) => {
      if (lang === 'en' && product.descriptionEn) return product.descriptionEn
      if (lang === 'ms' && product.descriptionMs) return product.descriptionMs
      return product.description
    },
    [lang]
  )

  const value = {
    lang,
    setLang: changeLang,
    t,
    productName,
    productDesc,
    languages: LANGUAGES,
    ready,
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useI18n must be used within a LanguageProvider')
  }
  return context
}

// 获取分类名的翻译key
export function categoryKey(category) {
  if (category === '服饰') return 'nav.fashion'
  if (category === '工艺品') return 'nav.handicraft'
  return null
}
