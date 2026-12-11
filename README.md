<<<<<<< HEAD
# Usta Eller Berber & Erkek Kuaförü - Online Randevu Sistemi

Bu proje, **Web Tasarımı Dersi** için hazırlanmış; berber ve erkek kuaförleri için modern, şık ve işlevsel bir **Online Randevu Alma Web Arayüzü** projesidir.

Proje saf **HTML5, CSS3 ve Vanilla JavaScript** (temel ve yalın kodlar) kullanılarak geliştirilmiştir. Herhangi bir harici kütüphaneye veya sunucu altyapısına ihtiyaç duymadan doğrudan tarayıcıda ve GitHub Pages üzerinde sorunsuz çalışır.

---

## 💈 Tasarım ve Renk Konsepti

* **Arka Plan:** Ferah, temiz ve modern **Beyaz** (`#ffffff`).
* **Ana Renkler:**
  * **Mavi (`#1565c0` - `#0d47a1`):** Güven veren kurumsal ton, kart kenarlıkları, butonlar ve detay çizgileri.
  * **Kırmızı (`#d32f2f` - `#b71c1c`):** Klasik berber direği (Barber Pole) aksiyon rengi, vurgular ve etiketler.
* **Berber Çizgileri:** 
  * Üst ve alt bantlarda klasik mavi-beyaz-kırmızı çapraz berber şeritleri (`repeating-linear-gradient`).
  * Bölüm geçişlerinde mavi-beyaz çizgili dekoratif ayırıcı hatlar.
  * CSS ile oluşturulmuş, dönen klasik animasyonlu berber direği gösterimi.

---

## 🚀 Öne Çıkan Özellikler

1. **İnteraktif Online Randevu Sistemi:**
   * **Hizmet Seçimi:** Saç kesimi, ustura sakal, çocuk tıraşı, VIP paket vb. (süre ve fiyatlarıyla birlikte).
   * **Berber Seçimi:** Ahmet Usta (Baş Berber), Burak Usta (Fade Uzmanı) ve Emre Usta (Klasik Kesim).
   * **Dinamik Takvim:** Geçmiş günleri engeller, bugünden itibaren 30 günü açar, Pazar günleri kapalı uyarısı verir.
   * **İnteraktif Saat Çipleri:** 09:00 - 20:30 arası müsait saat dilimlerinin seçimi.
   * **Canlı Randevu Özeti / Bilet Kartı:** Form dolduruldukça yan paneldeki bilet kartında hizmet, usta, tarih, saat ve toplam fiyat anlık olarak güncellenir.
   * **Gelişmiş Form Doğrulama:** Eksik alanlarda kullanıcı dostu Türkçe hata mesajları verir.

2. **Randevu Onay Bileti & Yazdırma Özelliği:**
   * Randevu onaylandığında otomatik rastgele rezervasyon kodu (Örn: `USTA-4819`) üretilir.
   * Şık bir randevu onay bileti açılır.
   * "Bileti Yazdır / Kaydet" butonu ile tarayıcı yazdırma ekranı açılır (özel `@media print` CSS stilleriyle sadece bilet yazdırılır).

3. **Kayıtlı "Randevularım" Yönetimi (`localStorage`):**
   * Alınan randevular tarayıcı hafızasında saklanır. Sayfa yenilense de kaybolmaz.
   * Üst menüdeki "Randevularım" butonundan alınan tüm aktif randevular görüntülenebilir ve istendiğinde tek tıkla iptal edilebilir.

4. **Hizmet ve Berber Kartı Entegrasyonu:**
   * Herhangi bir hizmet veya berber kartındaki "Randevu Al" butonuna tıklandığında, randevu formundaki ilgili seçenek otomatik seçilir ve form alanına yumuşak geçiş (`smooth scroll`) yapılır.

5. **Şeffaf Fiyat Listesi & Çalışma Saatleri Tablosu:**
   * Tüm fiyatlar, süreler ve haftalık çalışma saatleri şık bir tabloda sergilenir.

6. **Müşteri Yorumları & Sıkça Sorulan Sorular (Akordeon):**
   * İnteraktif açılır-kapanır SSS paneli.
   * Gerçekçi müşteri değerlendirmeleri.
   * **Canlı Yorum Ekleme & Beğeni Etkileşimi:** Kullanıcılar 1-5 arası interaktif yıldız puanı seçerek yeni yorum ekleyebilir, yorumları "Faydalı" olarak işaretleyebilir (`localStorage` ile kalıcıdır).

7. **Hizmet Arama, Kategori Filtreleme, Sıralama & Favoriler:**
   * Hizmetler bölümünde Türkçe karakter uyumlu canlı arama çubuğu.
   * Kategori çipleriyle filtreleme (`Tümü`, `Saç Bakımı`, `Sakal & Ustura`, `Cilt & VIP`, `Çocuk`, `Favorilerim`).
   * Fiyat, süre ve isme göre dinamik sıralama seçeneği.
   * Hizmet kartlarında favori (kalp) butonu ve Fiyat Listesi tablosunda hızlı arama.

8. **%100 Duyarlı (Responsive) Tasarım:**
   * Masaüstü, tablet ve akıllı telefonlarda kusursuz görünüm.
   * Mobil için akıcı hamburger menü.
=======
# webtasar-m-
# 💈 Berber Randevu Alma Sistemi

Bu proje, kullanıcıların internet üzerinden kolayca ve hızlıca berber randevusu almasını sağlayan web tabanlı bir otomasyon sistemidir. Web Tasarımı dersi kapsamında geliştirilmektedir.

---

## 🎯 Projenin Amacı
Müşterilerin telefonla arama zorunluluğunu ortadan kaldırarak; istedikleri hizmeti, berber koltuğunu/personelini, tarihi ve uygun saati seçip saniyeler içinde randevu oluşturmalarını sağlamaktır.

---

## ✨ Öne Çıkan Özellikler
- **Hizmet Seçimi:** Saç kesimi, sakal tıraşı, cilt bakımı, çocuk kesimi vb. fiyat ve süre bilgisiyle listeleme.
- **Dinamik Saat & Tarih Seçimi:** Dolu olan saatleri gizleyen / boş olan saatleri gösteren randevu takvimi.
- **Kişisel Bilgi & Onay:** Müşteri adı, telefon numarası ile randevu özeti alma.
- **Kullanıcı Dostu Arayüz:** Modern, karanlık tema (Dark Mode) destekli duyarlı (Responsive) tasarım.

---

## 🛠 Kullanılan Teknolojiler
- **HTML5:** Sayfa iskeleti ve semantik etiket yapısı
- **CSS3:** Flexbox, CSS Grid ve koyu tema tasarım mimarisi
- **JavaScript (ES6+):** Randevu seçimi, saat filtreleme ve dinamik form mantığı
- **Git & GitHub:** Sürüm kontrolü ve proje yönetimi
>>>>>>> d3ec3416497561508fad4d4ea3b8179ab5bc2c64

---

## 📁 Proje Dosya Yapısı
<<<<<<< HEAD

```
web tasarimm/
│
├── index.html          # Semantik HTML5 ana sayfa yapısı
├── README.md           # Proje tanıtım ve dokümantasyon dosyası
│
├── css/
│   └── style.css       # Temel ve modern CSS3 stilleri, berber çizgileri ve medya sorguları
│
├── js/
│   └── app.js          # Saf JavaScript: Randevu mantığı, localStorage, doğrulama, modallar
│
└── assets/             # İkonlar ve grafik bileşenleri klasörü
```

---

## 💻 Projeyi Yerelde Çalıştırma

Projeyi bilgisayarınızda çalıştırmak için:
1. `index.html` dosyasına çift tıklayarak herhangi bir internet tarayıcısında (Chrome, Edge, Firefox, Brave vb.) açabilirsiniz.
2. Veya **VS Code** kullanıyorsanız, `Live Server` eklentisiyle `Go Live` butonuna basabilirsiniz.

---

## 🌐 GitHub ve GitHub Pages Üzerinden Yayınlama Adımları

Ödevinizi GitHub üzerinden hocanıza sunmak ve canlı yayınlamak için aşağıdaki adımları takip edebilirsiniz:

1. **Git Başlatma ve Dosyaları Ekleme:**
   Terminali veya komut satırını proje klasöründe açın:
   ```bash
   git init
   git add .
   git commit -m "Usta Eller Berber Randevu Sitesi İlk Sürüm"
   ```

2. **GitHub Deposu Oluşturma:**
   * [github.com](https://github.com) adresine gidin.
   * "New Repository" butonuna tıklayın.
   * Depo adını belirleyin (Örn: `berber-randevu-sitesi`).
   * "Public" olarak seçin ve "Create repository" butonuna tıklayın.

3. **Uzak Depoya Yükleme (Push):**
   ```bash
   git remote add origin https://github.com/KULLANICI_ADINIZ/DEPO_ADINIZ.git
   git branch -M main
   git push -u origin main
   ```

4. **Canlı Siteyi Açma (GitHub Pages):**
   * GitHub deponuzun **Settings (Ayarlar)** sekmesine tıklayın.
   * Sol menüden **Pages** seçeneğine gelin.
   * **Branch** kısmından `main` dalını seçip **Save** butonuna tıklayın.
   * 1-2 dakika içinde siteniz `https://KULLANICI_ADINIZ.github.io/DEPO_ADINIZ/` adresinde canlıya alınacaktır.

---

## 👨‍🎓 Geliştirici Notu
Bu proje web tasarımı dersi standartlarına uygun, temiz kodlama prensipleriyle (Clean Code) hazırlanmış olup, kod blokları Türkçe açıklamalar ve yorum satırları ile detaylandırılmıştır.
=======
```text
.
├── index.html       # Ana sayfa ve randevu prototipi
├── ai_log.md        # AI destekli geliştirme günlüğü
└── README.md        # Proje tanıtım ve dokümantasyon dosyası
>>>>>>> d3ec3416497561508fad4d4ea3b8179ab5bc2c64
