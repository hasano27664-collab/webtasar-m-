/**
 * USTA ELLER BERBER & ERKEK KUAFÖRÜ
 * Online Randevu Sistemi - Ana JavaScript Dosyası (app.js)
 * Web Tasarımı Dersi Projesi
 * 
 * Özellikler:
 * 1. Dinamik Tarih ve Çalışma Günü Kontrolü (Bugün/Pazar kapalı kontrolü)
 * 2. İnteraktif Saat Dilimi Seçimi
 * 3. Canlı Bilet / Fiyat / Süre Hesaplama Önizlemesi
 * 4. Hizmet ve Berber Kartlarından Otomatik Seçim
 * 5. Detaylı Form Doğrulama (Validation)
 * 6. LocalStorage Entegrasyonu (Randevuları Tarayıcıda Saklama & İptal Etme)
 * 7. Randevu Onay Bileti & Yazdırma Fonksiyonu
 * 8. SSS Akordeon ve Mobil Menü Kontrolleri
 */

// Sayfa içeriği tamamen yüklendiğinde başlat
document.addEventListener('DOMContentLoaded', () => {
  initDateInput();
  initTimeSlotPicker();
  initFormInteractions();
  initServiceAndBarberCards();
  initAppointmentFormSubmit();
  initMyAppointmentsModal();
  initFaqAccordion();
  initNavigation();
  initBackToTop();
  updateAppointmentCountBadge();
  initFavoriteServices();
  initServiceSearchFilterSort();
  initPriceTableSearch();
  initCustomerReviewsInteraction();
});

/* ==========================================================================
   1. GLOBAL VERİLER VE YARDIMCI DEĞİŞKENLER
   ========================================================================== */
const STORAGE_KEY = 'usta_eller_appointments';
const FAVORITES_STORAGE_KEY = 'usta_eller_favorites';
const REVIEWS_STORAGE_KEY = 'usta_eller_reviews';
const HELPFUL_REVIEWS_KEY = 'usta_eller_helpful_reviews';

// Berber İsim Sözlüğü (Koddan okunabilir isme çevrim için)
const BARBER_NAMES = {
  'any': 'Fark Etmez / İlk Müsait Berber',
  'ahmet': 'Ahmet Yılmaz (Baş Berber)',
  'burak': 'Burak Demir (Skin Fade & Stilist)',
  'emre': 'Emre Kaya (Klasik & Çocuk Kesim)'
};

// Hizmet Bilgileri Sözlüğü
const SERVICES_DATA = {
  '1': { name: 'Klasik Saç Kesimi & Yıkama', price: 300, duration: 40 },
  '2': { name: 'Geleneksel Ustura Sakal Tıraşı', price: 200, duration: 30 },
  '3': { name: 'Saç & Sakal Kombo Bakım', price: 450, duration: 60 },
  '4': { name: 'Cilt Bakımı & Siyah Nokta Maskesi', price: 250, duration: 35 },
  '5': { name: 'Çocuk Saç Kesimi (1-12 Yaş)', price: 220, duration: 30 },
  '6': { name: 'VIP Damat & Özel Gün Paketi', price: 850, duration: 90 }
};

/* ==========================================================================
   2. TARİH SEÇİCİ BAŞLATMA VE SINIRLAR (MIN DATE: BUGÜN)
   ========================================================================== */
function initDateInput() {
  const dateInput = document.getElementById('dateInput');
  if (!dateInput) return;

  const today = new Date();
  
  // Format: YYYY-MM-DD
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const minDate = `${yyyy}-${mm}-${dd}`;

  // En erken bugün seçilebilir
  dateInput.min = minDate;

  // En geç 30 gün sonrası seçilebilir
  const maxDateObj = new Date();
  maxDateObj.setDate(today.getDate() + 30);
  const maxYYYY = maxDateObj.getFullYear();
  const maxMM = String(maxDateObj.getMonth() + 1).padStart(2, '0');
  const maxDD = String(maxDateObj.getDate()).padStart(2, '0');
  dateInput.max = `${maxYYYY}-${maxMM}-${maxDD}`;

  // Tarih değiştiğinde canlı özeti güncelle ve Pazar kontrolü yap
  dateInput.addEventListener('change', () => {
    const selectedDate = new Date(dateInput.value);
    const dateError = document.getElementById('dateError');

    // 0 = Pazar
    if (selectedDate.getUTCDay() === 0) {
      dateError.textContent = 'Salonumuz Pazar günleri kapalıdır. Lütfen başka bir gün seçiniz.';
      dateInput.classList.add('is-invalid');
      dateInput.value = '';
      updateLiveSummary();
      showToast('Pazar günleri kapalıyız, lütfen Pazartesi-Cumartesi arası bir gün seçiniz.', 'error');
    } else {
      dateError.textContent = '';
      dateInput.classList.remove('is-invalid');
      updateLiveSummary();
    }
  });
}

/* ==========================================================================
   3. SAAT DİLİMİ SEÇİCİ (TIME SLOTS)
   ========================================================================== */
function initTimeSlotPicker() {
  const container = document.getElementById('timeSlotsContainer');
  const hiddenInput = document.getElementById('selectedTimeInput');
  const timeError = document.getElementById('timeError');
  if (!container || !hiddenInput) return;

  const slotButtons = container.querySelectorAll('.time-slot-btn');

  slotButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Diğer butonların seçimini kaldır
      slotButtons.forEach(b => b.classList.remove('selected'));

      // Tıklanan butonu seçili yap
      btn.classList.add('selected');
      const timeVal = btn.getAttribute('data-time');
      hiddenInput.value = timeVal;
      
      if (timeError) timeError.textContent = '';
      updateLiveSummary();
    });
  });
}

/* ==========================================================================
   4. CANLI RANDEVU ÖZETİ GÜNCELLEME
   ========================================================================== */
function updateLiveSummary() {
  const serviceSelect = document.getElementById('serviceSelect');
  const barberSelect = document.getElementById('barberSelect');
  const dateInput = document.getElementById('dateInput');
  const hiddenTimeInput = document.getElementById('selectedTimeInput');

  // Özet kartındaki öğeler
  const summaryService = document.getElementById('summaryService');
  const summaryBarber = document.getElementById('summaryBarber');
  const summaryDate = document.getElementById('summaryDate');
  const summaryTime = document.getElementById('summaryTime');
  const summaryDuration = document.getElementById('summaryDuration');
  const summaryPrice = document.getElementById('summaryPrice');

  // 1. Hizmet & Fiyat Bilgisi
  const serviceId = serviceSelect.value;
  if (serviceId && SERVICES_DATA[serviceId]) {
    const serv = SERVICES_DATA[serviceId];
    summaryService.textContent = serv.name;
    summaryDuration.textContent = `${serv.duration} dk`;
    summaryPrice.textContent = `${serv.price} ₺`;
  } else {
    summaryService.textContent = 'Lütfen Seçiniz';
    summaryDuration.textContent = '- dk';
    summaryPrice.textContent = '0 ₺';
  }

  // 2. Berber Bilgisi
  const barberVal = barberSelect.value;
  summaryBarber.textContent = BARBER_NAMES[barberVal] || 'Fark Etmez';

  // 3. Tarih Bilgisi
  if (dateInput.value) {
    const d = new Date(dateInput.value);
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    summaryDate.textContent = d.toLocaleDateString('tr-TR', options);
  } else {
    summaryDate.textContent = '-';
  }

  // 4. Saat Bilgisi
  if (hiddenTimeInput.value) {
    summaryTime.textContent = hiddenTimeInput.value;
  } else {
    summaryTime.textContent = '-';
  }
}

/* ==========================================================================
   5. FORM İÇİ DEĞİŞİKLİK DİNLEYİCİLERİ
   ========================================================================== */
function initFormInteractions() {
  const serviceSelect = document.getElementById('serviceSelect');
  const barberSelect = document.getElementById('barberSelect');
  const fullName = document.getElementById('fullName');
  const phone = document.getElementById('phone');

  if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
      document.getElementById('serviceError').textContent = '';
      serviceSelect.classList.remove('is-invalid');
      updateLiveSummary();
    });
  }

  if (barberSelect) {
    barberSelect.addEventListener('change', () => {
      updateLiveSummary();
    });
  }

  // Telefon Girişinde Otomatik Boşluk Formatı (05XX XXX XX XX)
  if (phone) {
    phone.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, ''); // Sadece rakamlar
      if (val.length > 11) val = val.substring(0, 11);

      let formatted = '';
      if (val.length > 0) {
        formatted = val.substring(0, 4);
        if (val.length > 4) formatted += ' ' + val.substring(4, 7);
        if (val.length > 7) formatted += ' ' + val.substring(7, 9);
        if (val.length > 9) formatted += ' ' + val.substring(9, 11);
      }
      e.target.value = formatted;
      document.getElementById('phoneError').textContent = '';
      phone.classList.remove('is-invalid');
    });
  }

  if (fullName) {
    fullName.addEventListener('input', () => {
      document.getElementById('nameError').textContent = '';
      fullName.classList.remove('is-invalid');
    });
  }
}

/* ==========================================================================
   6. HİZMET VE BERBER KARTLARINDAN RANDEVU FORMU TETİKLEME
   ========================================================================== */
function initServiceAndBarberCards() {
  // Hizmet Kartlarındaki "Bu Hizmeti Seç" Butonları
  const selectServiceBtns = document.querySelectorAll('.select-service-btn');
  selectServiceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const serviceId = btn.getAttribute('data-service-id');
      const serviceSelect = document.getElementById('serviceSelect');
      
      if (serviceSelect && serviceId) {
        serviceSelect.value = serviceId;
        updateLiveSummary();

        // Forma yumuşak kaydır
        scrollToSection('randevu-al');

        // Kullanıcıya seçimi hissettirmek için formu vurgula
        serviceSelect.focus();
        showToast('Hizmet seçildi! Lütfen tarih ve saat belirleyin.', 'success');
      }
    });
  });

  // Berber Kartlarındaki "Randevu Al" Butonları
  const selectBarberBtns = document.querySelectorAll('.select-barber-btn');
  selectBarberBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const barberId = btn.getAttribute('data-barber-id');
      const barberSelect = document.getElementById('barberSelect');

      if (barberSelect && barberId) {
        barberSelect.value = barberId;
        updateLiveSummary();

        // Forma kaydır
        scrollToSection('randevu-al');

        showToast(`${btn.getAttribute('data-barber-name')} seçildi!`, 'success');
      }
    });
  });
}

function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    const navHeight = 80;
    const topPosition = section.getBoundingClientRect().top + window.pageYOffset - navHeight;
    window.scrollTo({
      top: topPosition,
      behavior: 'smooth'
    });
  }
}

/* ==========================================================================
   7. DETAYLI FORM DOĞRULAMA VE RANDEVU KAYDETME
   ========================================================================== */
function initAppointmentFormSubmit() {
  const form = document.getElementById('appointmentForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    // 1. Hizmet Kontrolü
    const serviceSelect = document.getElementById('serviceSelect');
    const serviceError = document.getElementById('serviceError');
    if (!serviceSelect.value) {
      serviceError.textContent = 'Lütfen bir hizmet seçiniz.';
      serviceSelect.classList.add('is-invalid');
      isValid = false;
    } else {
      serviceError.textContent = '';
      serviceSelect.classList.remove('is-invalid');
    }

    // 2. Tarih Kontrolü
    const dateInput = document.getElementById('dateInput');
    const dateError = document.getElementById('dateError');
    if (!dateInput.value) {
      dateError.textContent = 'Lütfen randevu tarihi seçiniz.';
      dateInput.classList.add('is-invalid');
      isValid = false;
    } else {
      dateError.textContent = '';
      dateInput.classList.remove('is-invalid');
    }

    // 3. Saat Kontrolü
    const selectedTimeInput = document.getElementById('selectedTimeInput');
    const timeError = document.getElementById('timeError');
    if (!selectedTimeInput.value) {
      timeError.textContent = 'Lütfen yukarıdaki saat dilimlerinden birini seçiniz.';
      isValid = false;
    } else {
      timeError.textContent = '';
    }

    // 4. Ad Soyad Kontrolü
    const fullName = document.getElementById('fullName');
    const nameError = document.getElementById('nameError');
    if (!fullName.value.trim() || fullName.value.trim().length < 3) {
      nameError.textContent = 'Lütfen geçerli bir ad ve soyad giriniz (en az 3 karakter).';
      fullName.classList.add('is-invalid');
      isValid = false;
    } else {
      nameError.textContent = '';
      fullName.classList.remove('is-invalid');
    }

    // 5. Telefon Kontrolü (En az 10 rakam)
    const phone = document.getElementById('phone');
    const phoneError = document.getElementById('phoneError');
    const digitsOnly = phone.value.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      phoneError.textContent = 'Lütfen 10 veya 11 haneli geçerli bir telefon numarası giriniz.';
      phone.classList.add('is-invalid');
      isValid = false;
    } else {
      phoneError.textContent = '';
      phone.classList.remove('is-invalid');
    }

    // Hata varsa dur
    if (!isValid) {
      showToast('Lütfen formdaki eksik alanları doldurunuz.', 'error');
      return;
    }

    // Form geçerli: Randevu Objesini Oluştur
    const servObj = SERVICES_DATA[serviceSelect.value];
    const barberKey = document.getElementById('barberSelect').value;
    const randomCode = 'USTA-' + Math.floor(1000 + Math.random() * 9000);

    const newAppointment = {
      id: Date.now().toString(),
      code: randomCode,
      customerName: fullName.value.trim(),
      phone: phone.value.trim(),
      email: document.getElementById('email').value.trim() || '-',
      note: document.getElementById('note').value.trim() || '',
      serviceId: serviceSelect.value,
      serviceName: servObj.name,
      price: servObj.price,
      duration: servObj.duration,
      barberKey: barberKey,
      barberName: BARBER_NAMES[barberKey],
      date: dateInput.value,
      time: selectedTimeInput.value,
      createdAt: new Date().toISOString()
    };

    // LocalStorage'a kaydet
    saveAppointmentToStorage(newAppointment);

    // Onay Biletini Doldur ve Göster
    showTicketModal(newAppointment);

    // Formu temizle ve Canlı Özeti Sıfırla
    resetAppointmentForm();
  });
}

function resetAppointmentForm() {
  const form = document.getElementById('appointmentForm');
  if (form) form.reset();

  const hiddenTime = document.getElementById('selectedTimeInput');
  if (hiddenTime) hiddenTime.value = '';

  const slotButtons = document.querySelectorAll('.time-slot-btn');
  slotButtons.forEach(b => b.classList.remove('selected'));

  updateLiveSummary();
}

/* ==========================================================================
   8. LOCALSTORAGE YÖNETİMİ (KAYDETME, LİSTELEME, İPTAL ETME)
   ========================================================================== */
function getStoredAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('LocalStorage okuma hatası:', e);
    return [];
  }
}

function saveAppointmentToStorage(appointment) {
  const list = getStoredAppointments();
  list.unshift(appointment); // Başa ekle
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  updateAppointmentCountBadge();
  showToast('Randevunuz sisteme başarıyla kaydedildi!', 'success');
}

function removeAppointmentFromStorage(id) {
  let list = getStoredAppointments();
  list = list.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  updateAppointmentCountBadge();
  renderAppointmentsList();
  showToast('Randevu iptal edildi.', 'success');
}

function updateAppointmentCountBadge() {
  const badge = document.getElementById('appointmentCountBadge');
  if (!badge) return;
  const list = getStoredAppointments();
  badge.textContent = list.length;
}

/* ==========================================================================
   9. MODALLAR: RANDEVU ONAY BİLETİ VE YAZDIRMA
   ========================================================================== */
function showTicketModal(appointment) {
  const modal = document.getElementById('ticketModal');
  if (!modal) return;

  // Bilet alanlarını doldur
  document.getElementById('ticketCode').textContent = appointment.code;
  document.getElementById('ticketCustomerName').textContent = appointment.customerName;
  document.getElementById('ticketPhone').textContent = appointment.phone;
  document.getElementById('ticketService').textContent = appointment.serviceName;
  document.getElementById('ticketBarber').textContent = appointment.barberName;

  const dateObj = new Date(appointment.date);
  const formattedDate = dateObj.toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  document.getElementById('ticketDate').textContent = formattedDate;
  document.getElementById('ticketTime').textContent = appointment.time;
  document.getElementById('ticketDuration').textContent = `${appointment.duration} Dakika`;
  document.getElementById('ticketPrice').textContent = `${appointment.price} ₺`;

  const noteBox = document.getElementById('ticketNoteBox');
  const ticketNote = document.getElementById('ticketNote');
  if (appointment.note) {
    ticketNote.textContent = appointment.note;
    noteBox.style.display = 'block';
  } else {
    noteBox.style.display = 'none';
  }

  modal.classList.add('active');

  // Kapatma Olayları
  const closeBtn = document.getElementById('closeTicketModalBtn');
  const finishBtn = document.getElementById('finishTicketBtn');
  const printBtn = document.getElementById('printTicketBtn');

  const closeModal = () => modal.classList.remove('active');

  if (closeBtn) closeBtn.onclick = closeModal;
  if (finishBtn) finishBtn.onclick = closeModal;

  if (printBtn) {
    printBtn.onclick = () => {
      window.print();
    };
  }

  // Dışına tıklandığında kapat
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
}

/* ==========================================================================
   10. MODALLAR: "RANDEVULARIM" LİSTESİ MODALI
   ========================================================================== */
function initMyAppointmentsModal() {
  const openBtn = document.getElementById('openMyAppointmentsBtn');
  const modal = document.getElementById('myAppointmentsModal');
  const closeBtn = document.getElementById('closeMyAppointmentsModalBtn');
  const closeFooterBtn = document.getElementById('closeMyAppointmentsFooterBtn');
  const addNewBtn = document.getElementById('addNewFromModalBtn');

  if (!openBtn || !modal) return;

  const openModal = () => {
    renderAppointmentsList();
    modal.classList.add('active');
  };

  const closeModal = () => {
    modal.classList.remove('active');
  };

  openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (closeFooterBtn) closeFooterBtn.addEventListener('click', closeModal);
  if (addNewBtn) {
    addNewBtn.addEventListener('click', () => {
      closeModal();
      scrollToSection('randevu-al');
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

function renderAppointmentsList() {
  const container = document.getElementById('appointmentsListContainer');
  if (!container) return;

  const list = getStoredAppointments();

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <h4>Henüz Kayıtlı Bir Randevunuz Yok</h4>
        <p>Hemen dilediğiniz berberden ve saatten kolayca yeni bir randevu alabilirsiniz.</p>
      </div>
    `;
    return;
  }

  let html = '';
  list.forEach(app => {
    const d = new Date(app.date);
    const dateFormatted = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });

    html += `
      <div class="appointment-item-card" data-id="${app.id}">
        <div class="app-details">
          <h4>${escapeHtml(app.serviceName)} - <span class="app-code">${escapeHtml(app.code)}</span></h4>
          <div class="app-meta">
            <span>📅 ${dateFormatted}</span>
            <span>⏰ ${escapeHtml(app.time)}</span>
            <span>✂️ ${escapeHtml(app.barberName)}</span>
            <span>💰 ${app.price} ₺</span>
          </div>
        </div>
        <button class="app-cancel-btn" onclick="cancelAppointment('${app.id}')">
          İptal Et
        </button>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Global scope'a iptal fonksiyonunu bağla (onclick için)
window.cancelAppointment = function(id) {
  if (confirm('Bu randevuyu iptal etmek istediğinize emin misiniz?')) {
    removeAppointmentFromStorage(id);
  }
};

/* ==========================================================================
   11. SSS (FAQ) AKORDEON FONKSİYONU
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Diğerlerini kapat
      faqItems.forEach(other => other.classList.remove('active'));

      // Tıklanılan kapalıysa aç
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   12. MOBİL MENÜ VE YAPIŞKAN NAVİGASYON (STICKY HEADER)
   ========================================================================== */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Mobil hamburger menü aç/kapat
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });

    // Menü linklerine tıklanınca mobilde menüyü kapat
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }

  // Scroll olayında navbar gölgesi & aktif menü linki
  window.addEventListener('scroll', () => {
    if (navbar) {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Aktif menü sekmesini güncelle
    highlightNavOnScroll();
  });
}

function highlightNavOnScroll() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY = window.pageYOffset;

  sections.forEach(current => {
    const sectionHeight = current.offsetHeight;
    const sectionTop = current.offsetTop - 120;
    const sectionId = current.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${sectionId}"]`);

    if (link) {
      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    }
  });
}

/* ==========================================================================
   13. YUKARI ÇIK BUTONU (BACK TO TOP)
   ========================================================================== */
function initBackToTop() {
  const backBtn = document.getElementById('backToTopBtn');
  if (!backBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backBtn.classList.add('show');
    } else {
      backBtn.classList.remove('show');
    }
  });

  backBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/* ==========================================================================
   14. BİLDİRİM TOAST MESAJI (NOTIFICATION HELPER)
   ========================================================================== */
let toastTimeout;
function showToast(message, type = 'info') {
  const toast = document.getElementById('toastNotification');
  if (!toast) return;

  clearTimeout(toastTimeout);

  toast.textContent = message;
  toast.className = 'toast-box show';

  if (type === 'success') toast.classList.add('success');
  if (type === 'error') toast.classList.add('error');

  toastTimeout = setTimeout(() => {
    toast.className = 'toast-box';
  }, 4000);
}

/* ==========================================================================
   15. GÜVENLİK YARDIMCISI (XSS ÖNLEME)
   ========================================================================== */
function escapeHtml(string) {
  if (!string) return '';
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ==========================================================================
   16. TÜRKÇE KARAKTER UYUMLU METİN NORMALİZASYONU
   ========================================================================== */
function normalizeTurkishText(text) {
  if (!text) return '';
  return String(text)
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

/* ==========================================================================
   17. HİZMET ARAMA, KATEGORİ FİLTRELEME VE SIRALAMA
   ========================================================================== */
let refreshServiceCatalogView = () => {};

function initServiceSearchFilterSort() {
  const grid = document.getElementById('servicesGrid');
  const searchInput = document.getElementById('serviceSearchInput');
  const clearBtn = document.getElementById('clearServiceSearch');
  const sortSelect = document.getElementById('serviceSortSelect');
  const filterChips = document.querySelectorAll('#serviceFilterChips .filter-chip');
  const emptyState = document.getElementById('servicesEmptyState');
  const resetBtn = document.getElementById('resetServiceFiltersBtn');
  const resultInfo = document.getElementById('servicesResultInfo');

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.service-card'));
  let activeFilter = 'all';

  const compareCards = (a, b, sortValue) => {
    const priceA = Number(a.getAttribute('data-service-price')) || 0;
    const priceB = Number(b.getAttribute('data-service-price')) || 0;
    const durationA = Number(a.getAttribute('data-service-duration')) || 0;
    const durationB = Number(b.getAttribute('data-service-duration')) || 0;
    const orderA = Number(a.getAttribute('data-order')) || 0;
    const orderB = Number(b.getAttribute('data-order')) || 0;
    const nameA = a.querySelector('.service-title')?.textContent.trim() || '';
    const nameB = b.querySelector('.service-title')?.textContent.trim() || '';

    switch (sortValue) {
      case 'price-asc':
        return priceA - priceB;
      case 'price-desc':
        return priceB - priceA;
      case 'duration-asc':
        return durationA - durationB;
      case 'name-asc':
        return nameA.localeCompare(nameB, 'tr-TR');
      default:
        return orderA - orderB;
    }
  };

  const applyView = () => {
    const rawQuery = searchInput ? searchInput.value : '';
    const query = normalizeTurkishText(rawQuery);
    const sortValue = sortSelect ? sortSelect.value : 'default';
    const favorites = getFavoriteServiceIds();

    if (clearBtn) {
      clearBtn.hidden = rawQuery.trim().length === 0;
    }

    // Sıralama uygula
    const sortedCards = [...cards].sort((a, b) => compareCards(a, b, sortValue));
    sortedCards.forEach(card => grid.appendChild(card));

    // Arama ve filtreleme uygula
    let visibleCount = 0;
    sortedCards.forEach(card => {
      const categories = (card.getAttribute('data-category') || '').split(/\s+/);
      const serviceId = card.getAttribute('data-service-id');
      const searchableText = normalizeTurkishText(
        [
          card.getAttribute('data-service-name'),
          card.querySelector('.service-title')?.textContent,
          card.querySelector('.service-desc')?.textContent,
          card.querySelector('.service-features')?.textContent
        ].join(' ')
      );

      const matchesSearch = !query || searchableText.includes(query);
      let matchesFilter = true;
      if (activeFilter === 'favorites') {
        matchesFilter = favorites.includes(serviceId);
      } else if (activeFilter !== 'all') {
        matchesFilter = categories.includes(activeFilter);
      }

      const isVisible = matchesSearch && matchesFilter;
      card.style.display = isVisible ? 'flex' : 'none';
      if (isVisible) visibleCount++;
    });

    if (resultInfo) {
      resultInfo.textContent = `${cards.length} hizmetten ${visibleCount} tanesi gösteriliyor`;
    }
    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  refreshServiceCatalogView = applyView;

  if (searchInput) {
    searchInput.addEventListener('input', applyView);
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchInput.focus();
      applyView();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', applyView);
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.getAttribute('data-filter') || 'all';
      applyView();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'default';
      activeFilter = 'all';
      filterChips.forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-filter') === 'all');
      });
      applyView();
    });
  }

  applyView();
}

/* ==========================================================================
   18. FİYAT LİSTESİ TABLOSUNDA HIZLI ARAMA
   ========================================================================== */
function initPriceTableSearch() {
  const searchInput = document.getElementById('priceSearchInput');
  const tbody = document.getElementById('pricingTableBody');
  const emptyRow = document.getElementById('priceEmptyRow');
  const countBadge = document.getElementById('priceResultCount');

  if (!searchInput || !tbody) return;

  const rows = Array.from(tbody.querySelectorAll('tr')).filter(r => r.id !== 'priceEmptyRow');

  const filterRows = () => {
    const query = normalizeTurkishText(searchInput.value);
    let visible = 0;

    rows.forEach(row => {
      const rowText = normalizeTurkishText(row.textContent);
      const match = !query || rowText.includes(query);
      row.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    if (emptyRow) emptyRow.hidden = visible > 0;
    if (countBadge) countBadge.textContent = `${visible} tarife`;
  };

  searchInput.addEventListener('input', filterRows);
}

/* ==========================================================================
   19. YENİ KULLANICI ETKİLEŞİMİ: FAVORİ HİZMETLER VE CANLI YORUM SİSTEMİ
   ========================================================================== */
function getFavoriteServiceIds() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveFavoriteServiceIds(ids) {
  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
}

function initFavoriteServices() {
  const favButtons = document.querySelectorAll('.service-fav-btn');
  const favCountBadge = document.getElementById('favCountBadge');
  if (!favButtons.length) return;

  const syncFavoriteUI = () => {
    const favorites = getFavoriteServiceIds();
    favButtons.forEach(btn => {
      const id = btn.getAttribute('data-service-id');
      const isFav = favorites.includes(id);
      btn.classList.toggle('is-favorite', isFav);
      btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
      btn.setAttribute('title', isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle');
    });
    if (favCountBadge) {
      favCountBadge.textContent = favorites.length;
    }
  };

  favButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-service-id');
      let favorites = getFavoriteServiceIds();
      const exists = favorites.includes(id);

      if (exists) {
        favorites = favorites.filter(item => item !== id);
        showToast('Hizmet favorilerden çıkarıldı.', 'info');
      } else {
        favorites.push(id);
        showToast('Hizmet favorilerinize eklendi!', 'success');
      }

      saveFavoriteServiceIds(favorites);
      syncFavoriteUI();
      refreshServiceCatalogView();
    });
  });

  syncFavoriteUI();
}

const RATING_LABELS = {
  1: '1/5 - Geliştirilmeli',
  2: '2/5 - İdare Eder',
  3: '3/5 - İyi',
  4: '4/5 - Çok İyi',
  5: '5/5 - Harika Deneyim'
};

function getStoredReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function getHelpfulReviewIds() {
  try {
    const raw = localStorage.getItem(HELPFUL_REVIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function initCustomerReviewsInteraction() {
  const toggleBtn = document.getElementById('toggleReviewFormBtn');
  const closeFormBtn = document.getElementById('closeReviewFormBtn');
  const formPanel = document.getElementById('reviewFormPanel');
  const reviewForm = document.getElementById('customerReviewForm');
  const reviewsGrid = document.getElementById('reviewsGrid');
  const starPicker = document.getElementById('starPicker');
  const ratingInput = document.getElementById('reviewRatingInput');
  const ratingText = document.getElementById('ratingPickerText');

  if (!reviewsGrid) return;

  // 1. Form Aç/Kapat Etkileşimi
  const setFormOpen = (isOpen) => {
    if (!formPanel || !toggleBtn) return;
    formPanel.hidden = !isOpen;
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isOpen) {
      document.getElementById('reviewerName')?.focus();
    }
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => setFormOpen(formPanel.hidden));
  }
  if (closeFormBtn) {
    closeFormBtn.addEventListener('click', () => setFormOpen(false));
  }

  // 2. İnteraktif 5 Yıldız Seçici (Hover & Tıklama)
  if (starPicker && ratingInput && ratingText) {
    const starBtns = Array.from(starPicker.querySelectorAll('.star-btn'));

    const paintStars = (value, className) => {
      starBtns.forEach(btn => {
        const starVal = Number(btn.getAttribute('data-rating'));
        btn.classList.toggle(className, starVal <= value);
      });
    };

    starBtns.forEach(btn => {
      const val = Number(btn.getAttribute('data-rating'));

      btn.addEventListener('mouseenter', () => {
        paintStars(val, 'hover');
        ratingText.textContent = RATING_LABELS[val];
      });

      btn.addEventListener('mouseleave', () => {
        starBtns.forEach(b => b.classList.remove('hover'));
        const current = Number(ratingInput.value) || 5;
        ratingText.textContent = RATING_LABELS[current];
      });

      btn.addEventListener('click', () => {
        ratingInput.value = String(val);
        paintStars(val, 'active');
        ratingText.textContent = RATING_LABELS[val];
      });
    });
  }

  // 3. Kayıtlı Kullanıcı Yorumlarını Ekrana Çiz
  const renderUserReviews = () => {
    reviewsGrid.querySelectorAll('.review-card[data-user-review="true"]').forEach(el => el.remove());

    const storedReviews = getStoredReviews();
    const fragment = document.createDocumentFragment();

    storedReviews.forEach(rev => {
      const card = document.createElement('div');
      card.className = 'review-card featured-review';
      card.setAttribute('data-review-id', rev.id);
      card.setAttribute('data-user-review', 'true');

      const stars = '★'.repeat(rev.rating) + '☆'.repeat(5 - rev.rating);
      const initials = rev.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0].toLocaleUpperCase('tr-TR'))
        .join('') || 'MÜ';

      const roleDisplay = rev.role
        ? `${escapeHtml(rev.role)} • ${escapeHtml(rev.barber)}`
        : `${escapeHtml(rev.barber)} Müşterisi`;

      card.innerHTML = `
        <div class="review-card-top">
          <div class="review-stars" aria-label="${rev.rating} yıldız">${stars}</div>
          <span class="review-new-badge">Yeni Yorum</span>
        </div>
        <p class="review-text">"${escapeHtml(rev.comment)}"</p>
        <div class="review-card-footer">
          <div class="review-author">
            <div class="author-avatar red-avatar">${escapeHtml(initials)}</div>
            <div class="author-info">
              <h4>${escapeHtml(rev.name)}</h4>
              <span>${roleDisplay}</span>
            </div>
          </div>
          <button type="button" class="helpful-btn" data-review-id="${escapeHtml(rev.id)}" data-base-count="0">
            👍 Faydalı (<span class="helpful-count">0</span>)
          </button>
        </div>
      `;
      fragment.appendChild(card);
    });

    reviewsGrid.prepend(fragment);
    syncHelpfulButtonsUI();
  };

  // 4. Faydalı Bulma (Beğeni) Butonları
  const syncHelpfulButtonsUI = () => {
    const likedIds = getHelpfulReviewIds();
    reviewsGrid.querySelectorAll('.helpful-btn').forEach(btn => {
      const id = btn.getAttribute('data-review-id');
      const baseCount = Number(btn.getAttribute('data-base-count')) || 0;
      const isLiked = likedIds.includes(id);
      const countSpan = btn.querySelector('.helpful-count');
      btn.classList.toggle('is-liked', isLiked);
      btn.setAttribute('aria-pressed', isLiked ? 'true' : 'false');
      if (countSpan) {
        countSpan.textContent = String(baseCount + (isLiked ? 1 : 0));
      }
    });
  };

  reviewsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.helpful-btn');
    if (!btn) return;

    const id = btn.getAttribute('data-review-id');
    let likedIds = getHelpfulReviewIds();
    const alreadyLiked = likedIds.includes(id);

    if (alreadyLiked) {
      likedIds = likedIds.filter(item => item !== id);
    } else {
      likedIds.push(id);
      showToast('Değerlendirmeyi faydalı bulduğunuz için teşekkürler!', 'success');
    }

    localStorage.setItem(HELPFUL_REVIEWS_KEY, JSON.stringify(likedIds));
    syncHelpfulButtonsUI();
  });

  // 5. Yeni Yorum Formu Gönderimi
  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('reviewerName');
      const roleInput = document.getElementById('reviewerRole');
      const barberSelect = document.getElementById('reviewBarberSelect');
      const commentInput = document.getElementById('reviewComment');

      const name = nameInput?.value.trim() || '';
      const role = roleInput?.value.trim() || '';
      const barber = barberSelect?.value || 'Ahmet Yılmaz';
      const rating = Math.min(5, Math.max(1, Number(ratingInput?.value) || 5));
      const comment = commentInput?.value.trim() || '';

      if (name.length < 2) {
        showToast('Lütfen adınızı ve soyadınızı giriniz.', 'error');
        nameInput?.focus();
        return;
      }

      if (comment.length < 10) {
        showToast('Lütfen en az 10 karakterlik bir yorum yazınız.', 'error');
        commentInput?.focus();
        return;
      }

      const newReview = {
        id: 'user-' + Date.now(),
        name,
        role,
        barber,
        rating,
        comment,
        createdAt: new Date().toISOString()
      };

      const stored = getStoredReviews();
      stored.unshift(newReview);
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(stored));

      reviewForm.reset();
      if (ratingInput) ratingInput.value = '5';
      if (starPicker && ratingText) {
        starPicker.querySelectorAll('.star-btn').forEach(b => b.classList.add('active'));
        ratingText.textContent = RATING_LABELS[5];
      }

      setFormOpen(false);
      renderUserReviews();
      showToast('Yorumunuz başarıyla yayınlandı! Teşekkür ederiz.', 'success');
    });
  }

  renderUserReviews();
}
