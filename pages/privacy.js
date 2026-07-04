import Head from 'next/head'
import { useI18n } from '../lib/i18n'
import { SITE } from '../lib/config'

export default function PrivacyPage() {
  const { lang } = useI18n()

  return (
    <div className="page-container max-w-3xl">
      <Head>
        <title>Privacy Policy - {SITE.name}</title>
        <meta name="description" content="Privacy Policy / Dasar Privasi / 隐私政策" />
      </Head>

      <h1 className="text-xl font-bold text-gray-900 mb-6">
        {lang === 'en' ? 'Privacy Policy' : lang === 'ms' ? 'Dasar Privasi' : '隐私政策'}
      </h1>

      <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
        <p className="text-xs text-gray-400">
          {lang === 'en' ? 'Last updated: ' + new Date().toLocaleDateString('en-GB')
            : lang === 'ms' ? 'Kemas kini terakhir: ' + new Date().toLocaleDateString('ms-MY')
            : '最后更新：' + new Date().toLocaleDateString('zh-CN')}
        </p>

        {lang === 'zh' && (
          <>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">1. 概述</h2>
              <p>Malaysia Craft（以下简称"我们"）尊重并保护您的个人隐私。本政策说明我们在您使用本网站及通过 WhatsApp 下单时，如何收集、使用和保护您的个人信息。</p>
              <p>本政策符合马来西亚《2010年个人数据保护法》（PDPA 2010）的要求。</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">2. 我们收集的信息</h2>
              <p>当您通过本网站下单时，我们会收集以下信息：</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>姓名 — 用于配送和订单确认</li>
                <li>电话号码 — 用于 WhatsApp 沟通和配送联系</li>
                <li>收货地址 — 用于商品配送</li>
                <li>订单信息 — 包括商品名称、数量、价格</li>
              </ul>
              <p>此外，您的浏览器会自动存储购物车信息和语言偏好（通过 localStorage）。</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">3. 信息使用</h2>
              <p>我们仅将您的个人信息用于：</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>处理和确认您的订单</li>
                <li>安排商品配送</li>
                <li>通过 WhatsApp 与您沟通订单事宜</li>
                <li>改进我们的产品和服务</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">4. 信息共享</h2>
              <p>我们不会向第三方出售或出租您的个人信息。我们仅在必要时与物流合作伙伴（如 J&T Express、Pos Laju）共享配送所需的姓名、电话和地址。</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">5. 信息存储</h2>
              <p>您的订单信息存储在您的浏览器本地（localStorage）和我们用于接收 WhatsApp 消息的设备上。我们不会在公共服务器上存储您的个人信息。</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">6. 您的权利</h2>
              <p>根据 PDPA 2010，您有权：</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>访问我们持有的关于您的个人信息</li>
                <li>要求更正不准确的信息</li>
                <li>要求删除您的个人信息</li>
                <li>撤回同意（可能导致无法处理订单）</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">7. 联系我们</h2>
              <p>如有任何关于隐私的问题，请通过 WhatsApp 联系我们。</p>
            </section>
          </>
        )}

        {lang === 'en' && (
          <>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">1. Overview</h2>
              <p>Malaysia Craft respects and protects your personal privacy. This policy explains how we collect, use, and protect your personal information when you use this website and place orders via WhatsApp.</p>
              <p>This policy complies with the Malaysian Personal Data Protection Act 2010 (PDPA 2010).</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">2. Information We Collect</h2>
              <p>When you place an order through this website, we collect:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Name — for delivery and order confirmation</li>
                <li>Phone number — for WhatsApp communication and delivery contact</li>
                <li>Delivery address — for product delivery</li>
                <li>Order details — including product names, quantities, and prices</li>
              </ul>
              <p>Additionally, your browser stores cart information and language preferences locally (via localStorage).</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">3. How We Use Information</h2>
              <p>We use your personal information only to:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Process and confirm your orders</li>
                <li>Arrange product delivery</li>
                <li>Communicate with you about orders via WhatsApp</li>
                <li>Improve our products and services</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">4. Information Sharing</h2>
              <p>We do not sell or rent your personal information to third parties. We only share delivery-required information (name, phone, address) with logistics partners (e.g., J&T Express, Pos Laju) when necessary.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">5. Information Storage</h2>
              <p>Your order information is stored locally in your browser (localStorage) and on our device used to receive WhatsApp messages. We do not store your personal information on public servers.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">6. Your Rights</h2>
              <p>Under PDPA 2010, you have the right to:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Access personal information we hold about you</li>
                <li>Request correction of inaccurate information</li>
                <li>Request deletion of your personal information</li>
                <li>Withdraw consent (which may prevent order processing)</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">7. Contact Us</h2>
              <p>For any privacy-related questions, please contact us via WhatsApp.</p>
            </section>
          </>
        )}

        {lang === 'ms' && (
          <>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">1. Gambaran Keseluruhan</h2>
              <p>Malaysia Craft menghormati dan melindungi privasi peribadi anda. Dasar ini menerangkan bagaimana kami mengumpul, menggunakan, dan melindungi maklumat peribadi anda.</p>
              <p>Dasar ini mematuhi Akta Perlindungan Data Peribadi 2010 (PDPA 2010) Malaysia.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">2. Maklumat Yang Dikumpul</h2>
              <p>Apabila anda membuat pesanan, kami mengumpul:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Nama — untuk penghantaran dan pengesahan pesanan</li>
                <li>Nombor telefon — untuk komunikasi WhatsApp dan penghantaran</li>
                <li>Alamat penghantaran — untuk penghantaran produk</li>
                <li>Butiran pesanan — termasuk nama produk, kuantiti, dan harga</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">3. Penggunaan Maklumat</h2>
              <p>Kami menggunakan maklumat peribadi anda hanya untuk:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Memproses dan mengesahkan pesanan anda</li>
                <li>Menyusun penghantaran produk</li>
                <li>Berkomunikasi mengenai pesanan via WhatsApp</li>
                <li>Meningkatkan produk dan perkhidmatan kami</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">4. Perkongsian Maklumat</h2>
              <p>Kami tidak menjual atau menyewa maklumat peribadi anda kepada pihak ketiga. Kami hanya berkongsi maklumat penghantaran dengan rakan kongsi logistik (cth. J&T Express, Pos Laju).</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">5. Penyimpanan Maklumat</h2>
              <p>Maklumat pesanan disimpan secara tempatan dalam pelayar anda (localStorage) dan pada peranti kami. Kami tidak menyimpan maklumat peribadi anda di pelayan awam.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">6. Hak Anda</h2>
              <p>Di bawah PDPA 2010, anda berhak untuk:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Mengakses maklumat peribadi yang kami pegang</li>
                <li>Meminta pembetulan maklumat yang tidak tepat</li>
                <li>Meminta pemadaman maklumat peribadi</li>
                <li>Menarik balik persetujuan</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">7. Hubungi Kami</h2>
              <p>Untuk sebarang persoalan berkaitan privasi, sila hubungi kami via WhatsApp.</p>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
