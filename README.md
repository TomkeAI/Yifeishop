# Malaysia Craft — 马来西亚手作电商

面向马来西亚市场的手工艺品购物网站。用户浏览商品、加入购物车后，通过 WhatsApp 发送订单完成下单，无需注册、无需在线支付。

## 功能特性

- **商品浏览**：首页精选推荐 + 全部商品，支持按分类筛选（服饰 / 工艺品）
- **搜索与排序**：关键词搜索（中/英/马来文），按价格/名称排序
- **商品详情**：多规格选择（尺码/颜色）、库存状态、规格参数、相关推荐
- **购物车**：localStorage 持久化、规格区分、数量调整
- **WhatsApp 下单**：站内填写收货信息 → 生成订单号 → 跳转 WhatsApp 发送订单
- **订单持久化**：Vercel KV (Upstash Redis) 服务端存储，管理后台集中查看
- **管理后台**：`/admin` 页面查看所有订单、统计概览、状态管理
- **订单历史**：客户端 localStorage 保存，可重新发送 WhatsApp
- **多语言**：中文 / English / Bahasa Malaysia 三语切换
- **SEO**：每页 meta 标签、sitemap.xml、robots.txt、Open Graph
- **合规**：隐私政策（PDPA 2010）、服务条款
- **移动端**：底部导航栏、响应式布局
- **骨架屏**：加载状态占位

## 技术栈

- Next.js 14 (Pages Router, SSG + API Routes)
- React 18
- Tailwind CSS 3
- Upstash Redis (Vercel KV) — 订单服务端持久化

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.local.example` 为 `.env.local` 并填入你的信息：

```bash
cp .env.local.example .env.local
```

| 变量 | 说明 | 必填 |
|------|------|------|
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp 号码（马来西亚格式，如 60123456789） | 是 |
| `NEXT_PUBLIC_SITE_URL` | 站点 URL（用于 SEO） | 是 |
| `ADMIN_PASSWORD` | 管理后台密码（访问 /admin 页面时需要） | 推荐 |
| `KV_REST_API_URL` | Upstash Redis REST URL（订单持久化） | 推荐 |
| `KV_REST_API_TOKEN` | Upstash Redis REST Token | 推荐 |

> **注意**：如果不配置 KV，网站仍可正常运行，但订单仅保存在客户浏览器 localStorage，无法在管理后台集中查看。

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 构建生产版本

```bash
npm run build
npm start
```

## 管理后台

访问 `/admin` 页面，输入管理密码即可进入订单管理后台。

功能包括：
- **统计概览**：总订单数、近30天订单、总金额、待处理数
- **订单列表**：按状态筛选（待确认/已确认/已发货/已完成/已取消）、分页
- **订单详情**：商品明细、收件信息、运输方式
- **状态管理**：点击订单可修改状态

> 管理密码由环境变量 `ADMIN_PASSWORD` 配置。如果未设置，开发环境可直接访问，生产环境会被拦截。

## 配置 Upstash Redis（订单持久化）

### 方式一：通过 Vercel 集成（推荐）

1. 在 Vercel 项目页面点击 **Storage** 标签
2. 点击 **Create Database** → 选择 **Upstash Redis**
3. 创建后点击 **Connect to Project**，环境变量会自动注入
4. 设置 `ADMIN_PASSWORD` 环境变量
5. 重新部署

### 方式二：手动注册 Upstash

1. 注册 [Upstash](https://upstash.com) 账号（免费额度：10,000 命令/天）
2. 创建 Redis 数据库
3. 复制 REST URL 和 Token 到 `.env.local`：
   ```
   KV_REST_API_URL=https://your-db.upstash.io
   KV_REST_API_TOKEN=your-token-here
   ```
4. 在 Vercel 项目设置中添加相同的环境变量

> 免费额度 10,000 命令/天，月订单 <100 单绰绰有余（每单约 3-5 条命令）。

## 项目结构

```
├── components/              # 组件
│   ├── Layout.js            # 全局布局（Header + Footer + BottomNav）
│   ├── ProductCard.js       # 商品卡片
│   ├── WhatsAppFloat.js     # 浮动 WhatsApp 按钮
│   ├── WhatsAppOrderButton.js    # 下单按钮（调 API + 跳 WhatsApp）
│   ├── LanguageSwitcher.js  # 语言切换
│   ├── BottomNav.js         # 移动端底部导航
│   ├── SearchBar.js         # 搜索 + 排序
│   ├── StockBadge.js        # 库存标签
│   ├── ShippingForm.js      # 收货信息表单（校验+自动保存）
│   └── Skeleton.js          # 骨架屏
├── data/
│   └── products.js          # 商品数据（含库存、规格、多语言）
├── lib/
│   ├── config.js            # 全站配置
│   ├── cart.js              # 购物车 Context
│   ├── i18n.js              # 多语言 Provider + 翻译字典
│   ├── orders.js            # 客户端订单管理（localStorage）
│   ├── kv.js                # 服务端订单持久化（Upstash Redis）
│   └── format.js            # 价格/日期格式化
├── pages/
│   ├── _app.js              # App 入口
│   ├── _document.js         # HTML 文档
│   ├── index.js             # 首页
│   ├── cart.js              # 购物车页
│   ├── products/[id].js     # 商品详情页
│   ├── orders.js            # 客户端订单历史页
│   ├── admin.js             # 管理后台（订单管理）
│   ├── privacy.js           # 隐私政策（PDPA）
│   ├── terms.js             # 服务条款
│   ├── 404.js               # 自定义 404
│   ├── api/order.js         # 订单创建 API（生成订单号 + 写入 KV）
│   ├── api/orders.js        # 订单管理 API（列表/统计/状态更新）
│   ├── sitemap.xml.js       # 站点地图
│   └── robots.txt.js        # 爬虫规则
├── public/
│   ├── images/              # 商品图片
│   │   └── products/        # 真实产品图目录
│   ├── favicon.svg          # 站点图标
│   └── manifest.json        # PWA 清单
├── styles/
│   └── globals.css          # 全局样式
└── next.config.js
```

## 添加真实商品图片

1. 将产品图片放入 `public/images/products/` 目录
2. 命名建议：`{product-id}-1.jpg`, `{product-id}-2.jpg`
3. 更新 `data/products.js` 中对应商品的 `image` 和 `images` 字段

## 部署到 Vercel

1. 推送代码到 GitHub
2. 在 Vercel 导入项目
3. 配置环境变量：
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — 你的 WhatsApp 号码
   - `NEXT_PUBLIC_SITE_URL` — 你的域名
   - `ADMIN_PASSWORD` — 管理后台密码
4. 在 Vercel Storage 创建 Upstash Redis 并连接项目
5. 部署

> 月订单 <100 单的规模，Vercel 免费额度完全够用。

## 后续改进方向

- [ ] 接入真实支付（Stripe / FPX）
- [ ] 接入物流 API（J&T / Pos Laju）自动计算运费
- [ ] 迁移 TypeScript
- [ ] 添加商品评价系统
- [ ] 接入 Google Analytics 4
