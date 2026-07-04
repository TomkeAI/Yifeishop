import Head from 'next/head'
import { useI18n } from '../lib/i18n'
import { SITE } from '../lib/config'

export default function TermsPage() {
  const { lang } = useI18n()

  return (
    <div className="page-container max-w-3xl">
      <Head>
        <title>Terms of Service - {SITE.name}</title>
        <meta name="description" content="Terms of Service / Terma Perkhidmatan / 服务条款" />
      </Head>

      <h1 className="text-xl font-bold text-gray-900 mb-6">
        {lang === 'en' ? 'Terms of Service' : lang === 'ms' ? 'Terma Perkhidmatan' : '服务条款'}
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
              <h2 className="text-sm font-bold text-gray-900 mb-2">1. 接受条款</h2>
              <p>使用本网站即表示您同意以下服务条款。如不同意，请勿使用本网站。</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">2. 订单与付款</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>所有订单通过 WhatsApp 提交和确认。</li>
                <li>订单提交后，我们将通过 WhatsApp 与您确认商品库存、运费和付款方式。</li>
                <li>付款方式由双方在 WhatsApp 中协商确定（如银行转账、货到付款等）。</li>
                <li>订单在确认付款后开始处理。</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">3. 配送</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>我们支持全马来西亚配送，合作物流包括 J&T Express、Pos Laju 等。</li>
                <li>运费根据目的地和商品重量计算，具体费用在 WhatsApp 确认。</li>
                <li>配送时间通常为 2-5 个工作日（西马）或 5-10 个工作日（东马）。</li>
                <li>支持面交（限特定区域）。</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">4. 退换货政策</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>手工制品可能存在轻微差异，这属于正常工艺特征，非质量问题。</li>
                <li>如收到损坏商品，请在签收后 48 小时内通过 WhatsApp 联系我们，附上照片。</li>
                <li>非质量问题不支持退换货。</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">5. 商品信息</h2>
              <p>我们尽力确保商品信息准确，但因手工制作特性，实际产品可能与图片略有差异。商品价格和库存可能随时变更，以 WhatsApp 确认时为准。</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">6. 责任限制</h2>
              <p>本网站不承担因使用本网站或购买商品而产生的间接损失。我们的责任以商品购买金额为限。</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">7. 联系方式</h2>
              <p>如有任何问题，请通过 WhatsApp 联系我们。</p>
            </section>
          </>
        )}

        {lang === 'en' && (
          <>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">1. Acceptance of Terms</h2>
              <p>By using this website, you agree to the following terms of service. If you do not agree, please do not use this website.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">2. Orders & Payment</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>All orders are submitted and confirmed via WhatsApp.</li>
                <li>After submission, we will confirm stock, shipping, and payment method via WhatsApp.</li>
                <li>Payment methods are agreed upon in WhatsApp (e.g., bank transfer, COD).</li>
                <li>Orders are processed after payment confirmation.</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">3. Delivery</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>We deliver nationwide across Malaysia via J&T Express, Pos Laju, etc.</li>
                <li>Shipping costs depend on destination and weight, confirmed via WhatsApp.</li>
                <li>Delivery typically takes 2-5 business days (West Malaysia) or 5-10 days (East Malaysia).</li>
                <li>Self-pickup available in select areas.</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">4. Returns & Exchanges</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Handmade products may have slight variations — this is a normal characteristic, not a defect.</li>
                <li>If you receive a damaged item, contact us via WhatsApp within 48 hours with photos.</li>
                <li>Returns are not accepted for non-quality issues.</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">5. Product Information</h2>
              <p>We strive for accuracy, but handmade products may differ slightly from images. Prices and stock may change without notice; confirmed at WhatsApp confirmation.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">6. Limitation of Liability</h2>
              <p>This website is not liable for indirect damages. Our liability is limited to the purchase amount.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">7. Contact</h2>
              <p>For any questions, please contact us via WhatsApp.</p>
            </section>
          </>
        )}

        {lang === 'ms' && (
          <>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">1. Penerimaan Terma</h2>
              <p>Dengan menggunakan laman web ini, anda bersetuju dengan terma perkhidmatan berikut.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">2. Pesanan & Bayaran</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Semua pesanan dihantar dan disahkan via WhatsApp.</li>
                <li>Stok, penghantaran, dan bayaran disahkan via WhatsApp.</li>
                <li>Kaedah bayaran dipersetujui dalam WhatsApp (cth. pemindahan bank, COD).</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">3. Penghantaran</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Penghantaran ke seluruh Malaysia melalui J&T Express, Pos Laju, dll.</li>
                <li>Kos penghantaran bergantung pada destinasi dan berat.</li>
                <li>2-5 hari bekerja (Semenanjung) atau 5-10 hari (Sabah/Sarawak).</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">4. Pemulangan & Pertukaran</h2>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Produk buatan tangan mungkin ada sedikit variasi — ini normal.</li>
                <li>Hubungi kami dalam 48 jam dengan foto jika barang rosak.</li>
              </ul>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">5. Maklumat Produk</h2>
              <p>Produk buatan tangan mungkin berbeza sedikit daripada gambar. Harga dan stok boleh berubah.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">6. Had Liabiliti</h2>
              <p>Liabiliti terhad kepada jumlah pembelian.</p>
            </section>
            <section>
              <h2 className="text-sm font-bold text-gray-900 mb-2">7. Hubungi</h2>
              <p>Untuk sebarang soalan, sila hubungi kami via WhatsApp.</p>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
