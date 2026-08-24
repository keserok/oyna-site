// ════════════════════════════════════════════════════════════════════════════
// yasal-esitle.mjs — Yasal sayfaları UYGULAMA DEPOSUNDAN kopyalar.
//
// NEDEN VAR: bu sitedeki yasal sayfalar 24 Ağustos 2026'ya kadar ELLE
// tutuluyordu ve uygulama deposundaki kanonik metinden SAPMIŞTI. Sapmanın
// bedeli kozmetik değildi:
//   · Site, şirketin İÇ UYUM NOTLARINI yayınlıyordu — "bu henüz
//     değerlendirilmedi", "teyit edilmelidir" gibi cümleler halka açık
//     yasal sayfada duruyordu. Uygulama deposu bu notları ic-notlar/ altına
//     taşıyıp üreticide "varsayılan gizli" kuralıyla yasaklamıştı; site
//     o korumanın dışındaydı.
//   · İade modeli TERSTİ: site "OYNA cüzdanına iade" diyordu, oysa cüzdan
//     16 Ağustos'ta kalıcı olarak kapatıldı (prensip §2.10) ve iade KARTA
//     yapılıyor.
//   · İletişim adresi, tarihler ve şifre maddesi de eskiydi.
//
// TEK KAYNAK: /home/user/OYNA/sozlesmeler/oyuncu/*.md → (build-legal-pages.mjs)
// → OYNA/public/*.html → (bu script) → oyna-site/yasal/*.html
//
// Kullanım:  node scripts/yasal-esitle.mjs [uygulama-deposu-yolu]
// Varsayılan yol: ../OYNA
// ════════════════════════════════════════════════════════════════════════════
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const UYGULAMA = resolve(process.argv[2] ?? join(KOK, '..', 'OYNA'));
const KAYNAK = join(UYGULAMA, 'public');
const HEDEF = join(KOK, 'yasal');

const SAYFALAR = [
  'kullanim-sartlari.html', 'kvkk-aydinlatma.html', 'kvkk-acik-riza.html',
  'mesafeli-satis.html', 'veli-muvafakatnamesi.html', 'topluluk-kurallari.html',
  'gizlilik.html', 'cerez-politikasi.html', 'hesap-silme.html', 'yasal.html',
];

// Uygulama deposu Vercel'de `cleanUrls` ile uzantısız yolları da çözer ve
// sayfalar kökten (/gizlilik) servis edilir. Bu site ise GitHub Pages'te
// düz statik ve sayfalar /yasal/ altında duruyor → bağlantılar GÖRECELİ ve
// uzantılı olmalı. Uzantısız biçim burada 404 verirdi.
const SLUGLAR = [
  'kullanim-sartlari', 'kvkk-aydinlatma', 'kvkk-acik-riza', 'mesafeli-satis',
  'veli-muvafakatnamesi', 'topluluk-kurallari', 'gizlilik', 'cerez-politikasi',
  'hesap-silme', 'yasal',
];

const baglantilariCevir = (html) => {
  let c = html;
  for (const slug of SLUGLAR) {
    // Önce uzantılı biçim, sonra uzantısız — sıra önemli, aksi hâlde
    // "/gizlilik" kuralı "/gizlilik.html"i de yakalar ve ".html.html" üretir.
    c = c.replaceAll(`href="/${slug}.html"`, `href="${slug}.html"`);
    c = c.replaceAll(`href="/${slug}"`, `href="${slug}.html"`);
  }
  return c;
};

if (!existsSync(KAYNAK)) {
  console.error(`HATA: uygulama deposu bulunamadı: ${KAYNAK}`);
  console.error('Kullanım: node scripts/yasal-esitle.mjs /yol/OYNA');
  process.exit(1);
}

// Uygulama deposunda üreticinin çalıştırıldığından emin ol: kanonik markdown
// güncellenip build:legal koşulmadıysa buradan BAYAT metin kopyalanır.
const YASAK = [
  'Bilinen açık:', 'teyit edilmelidir', 'henüz değerlendirilmedi',
  'uyum takip paneli', 'şifre sistemi yoktur',
];

let sayac = 0;
const sorunlar = [];
for (const dosya of SAYFALAR) {
  const kaynakYol = join(KAYNAK, dosya);
  if (!existsSync(kaynakYol)) { sorunlar.push(`${dosya}: kaynakta YOK`); continue; }
  const ham = readFileSync(kaynakYol, 'utf8');

  // SON SAVUNMA HATTI: iç not ya da geçersiz madde yayına çıkmasın.
  for (const iz of YASAK) {
    if (ham.includes(iz)) sorunlar.push(`${dosya}: yasaklı ifade yayına çıkıyor → "${iz}"`);
  }

  writeFileSync(join(HEDEF, dosya), baglantilariCevir(ham), 'utf8');
  sayac++;
  console.log(`  eşitlendi: yasal/${dosya}`);
}

if (sorunlar.length) {
  console.error('\n✖ DURDURULDU — yayına çıkmaması gereken içerik var:');
  sorunlar.forEach((s) => console.error(`   · ${s}`));
  console.error('\nÖnce uygulama deposunda düzelt, sonra `npm run build:legal` koş.');
  process.exit(1);
}

console.log(`\n✓ ${sayac} yasal sayfa uygulama deposundan eşitlendi.`);
