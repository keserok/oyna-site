# OYNA — Tanıtım Sitesi

OYNA'nın tek sayfalık tanıtım sitesi. Kaynak tasarım: claude.ai/design "Oyna website tasarımı" projesindeki `OYNA Websitesi.dc.html` (3a — siyah-beyaz vitrin, simetrik kurgu). Değerler `design_handoff_oyna_website/README.md` devir paketindeki tablolardan birebir uygulandı.

## Çalıştırma

Statik sitedir; derleme adımı yoktur. Herhangi bir statik sunucu ile:

```bash
python3 -m http.server 4173
```

Sonra `http://localhost:4173` açılır. (Doğrudan `index.html` çift tıklamak da çalışır; yalnızca Archivo fontu için internet gerekir.)

## Yasal sayfalar — ELLE DÜZENLENMEZ

`yasal/` altındaki 10 HTML dosyası **üretilmiş kopyadır**. Tek kaynak uygulama
deposundadır:

```
OYNA/sozlesmeler/oyuncu/*.md   (kanonik metin)
      ↓  npm run build:legal
OYNA/public/*.html
      ↓  node scripts/yasal-esitle.mjs /yol/OYNA
oyna-site/yasal/*.html
```

Metin değişecekse **markdown'ı** düzenleyin, sonra iki komutu sırayla koşun.
Buradaki HTML'i elle düzenlemek sapmaya yol açar.

**Bu kural niye var (24 Ağustos 2026):** site elle tutuluyordu ve kanonik
metinden sapmıştı. Sapmanın bedeli kozmetik değildi:

- Site, şirketin **iç uyum notlarını yayınlıyordu** — "bu henüz
  değerlendirilmedi", "teyit edilmelidir" gibi cümleler halka açık yasal
  sayfada duruyordu. Uygulama deposu bu notları `ic-notlar/` altına taşıyıp
  üreticide "varsayılan gizli" kuralıyla yasaklamıştı; site o korumanın
  dışındaydı.
- **İade modeli tersti:** site "OYNA cüzdanına iade" diyordu. Cüzdan
  16 Ağustos'ta kalıcı olarak kapatıldı (prensip §2.10); iade **karta** yapılır.
- İletişim adresi, tarihler ve hesap güvenliği maddesi eskiydi.

`yasal-esitle.mjs` son savunma hattı olarak bu ifadeleri tarar ve bulursa
kopyalamayı **durdurur**.

## Yapı

| Yol | İçerik |
| --- | --- |
| `index.html` | Tek sayfa — masaüstü (≥1024px) ve mobil (<768px) kırılımları aynı DOM'da |
| `css/styles.css` | Modernist token'ları + bileşenler + bölüm stilleri + kırılımlar |
| `js/main.js` | Reveal motoru, yapışkan bar + okuma çizgisi, parallax, form doğrulama |
| `assets/` | Logo (1024×1024, düz `#f4cc16`), dört fotoğraf, favicon, OG görseli |
| `yasal/` | Uygulama repo'sundan (`keserok/OYNA` → `public/`) alınan yasal sayfalar |

## Davranışlar

- **Hareket sistemi:** `[data-r]` öğeleri görüş alanının %97'sine girince bir kez açılır (`up` / `line` / `mask` / `maskL` / `rule` / `row` tipleri, easing `cubic-bezier(0.16,1,0.3,1)`). Aynı ebeveyn altındaki aynı tip öğelere otomatik 110ms kademe. Çapa ile atlanan bölümler görünmez kalmaz. `prefers-reduced-motion` açıksa tüm açılışlar anında biter, ticker ve parallax durur.
- **Üst bar:** kaydırınca dolgu 18→10px, gölge kazanır; alt kenardaki kırmızı çizgi sayfanın okuma yüzdesini gösterir.
- **Form:** Ad Soyad / E-posta / Mesaj zorunlu; hata durumunda kenarlık kırmızı + "Lütfen işaretli alanları doldur." + ilk hatalı alana odak; başarıda "Mesajın alındı." paneli. Gerçek gönderim için forma `data-endpoint="https://..."` verilmesi yeterlidir — JSON POST eder, gönderim sırasında butonu kilitleyip "Gönderiliyor…" gösterir.

## Bilinçli kararlar (referanstan sapmalar)

1. Çapa id'leri canvas öneklerinden arındırıldı: `#3a-roller` → `#roller` vb.
2. Mobil üst bardaki "62px çentik payı" gerçek dünyada `calc(14px + env(safe-area-inset-top))` olarak uygulandı — çentikli cihazlarda ~62px'e denk gelir, çentiksiz cihazlarda boşluk bırakmaz.
3. Bölüm etiketleri (h6) devir paketindeki tipografi tablosuna göre 11px / 0.14em / `--color-accent-700` (mobil 12px); canvas'taki 13px varsayılanı değil.
4. Hero etiketi Archivo (spec: tüm yazı Archivo); canvas'taki tekil `Arial` kalıntısı alınmadı.
5. Hero ve kapanış mağaza butonları spec §3.2/§3.10'a göre metin butonu olarak eklendi; gerçek mağaza adresleri henüz olmadığından `#top`'a bağlılar.
6. Footer yasal bağlantıları repo'daki gerçek sayfalara bağlandı (spec §9'daki eksik kapatıldı); `<title>`, meta açıklama ve OG etiketleri eklendi.
7. Ticker şerit mobilde yok — referans canvas'ın mobil kurgusunda da yok (devir paketi §3 girişindeki "her bölümün mobil karşılığı vardır" cümlesine rağmen canvas esas alındı).
8. Mobil başlık `letter-spacing`/`line-height` değerleri canvas'taki açık inline değerlerden alındı (h1 -0.03em, bölüm h2 -0.02em, kapanış 0.98/-0.03em); devir paketi tablosundaki tek sütunlu değerler masaüstünü tarif ediyor.
9. Hareket motoru canvas'taki motorla birebir aynı geçiş setini kullanır (`opacity 0.85s / transform 1s / clip-path 1.15s`); §4 tablosundaki `row: 0.85s` bu setin kısaltmasıdır.

## Sonradan istenen değişiklikler

- Güvenli ödeme bölümündeki amblem kartı fotoğrafı tamamen sabit (giriş animasyonu ve hover hareketi kaldırıldı — 2026-08-17 isteği).
- Form, FormSubmit üzerinden `mirackeremcuruksulu@gmail.com` adresine gönderir (`data-endpoint`). İlk gerçek gönderimde FormSubmit bu adrese tek seferlik bir doğrulama maili yollar; içindeki bağlantıya tıklanınca aktifleşir.

## Bekleyen işler

- Gerçek App Store / Google Play adresleri çıkınca hero + kapanış butonlarına bağlanmalı.
- Özel alan adına (ör. oyna.app) geçilirse `og:url`/`og:image` adresleri güncellenmeli.
- İsteğe bağlı: fotoğrafları WebP/AVIF + `srcset` ile sunmak, logoyu SVG'ye vektörleştirmek.

## Bilinen erişilebilirlik sınırları (tasarım sisteminden gelir)

- Krem-üstü-kırmızı birincil buton metni (14–16px, `#f3f2f2` / `#ec3013` ≈ 3.8:1) ve %55 opaklıktaki dipnotlar (≈ 3.7:1) WCAG AA'nın 4.5:1 eşiğinin altında — marka renkleri devir paketinde "nihai" ilan edildiği için korundu. AA hedeflenirse buton zemini `--color-accent-700`'e koyulaştırılabilir, dipnot karışımı %70'e çıkarılabilir.
- Ticker hover'da duruyor ama kalıcı bir durdurma düğmesi yok (WCAG 2.2.2 için tam uyum istenirse eklenmeli). `prefers-reduced-motion` açıkken tamamen durur.
