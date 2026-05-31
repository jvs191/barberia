/*
  Barbería Flow - Core Application Logic
  Author: Antigravity Agent
*/

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initMobileMenu();
  initBeforeAfterSlider();
  initScrollAnimations();
  initStatsCounter();
  initBookingSystem();
  initDarkMode();
  initGalleryFilter();
  initServiceWorker();
  initI18n();
});

/* 1. Preloader Hide */
function initPreloader() {
  const loader = document.getElementById('preloader');
  if (!loader) return;
  
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.style.opacity = '0';
      loader.style.pointerEvents = 'none';
      setTimeout(() => {
        loader.remove();
      }, 800);
    }, 1500); // Elegant delay for a premium feel
  });
}

/* 2. Mobile Menu Hamburger Morph and Reveal */
function initMobileMenu() {
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuLinks = document.querySelectorAll('.mobile-menu-link');
  const line1 = document.getElementById('menu-line-1');
  const line2 = document.getElementById('menu-line-2');
  
  if (!menuBtn || !mobileMenu) return;
  
  let isOpen = false;
  
  function toggleMenu() {
    isOpen = !isOpen;
    if (isOpen) {
      // Hamburger morph to X
      line1.style.transform = 'translateY(3px) rotate(45deg)';
      line2.style.transform = 'translateY(-3px) rotate(-45deg)';
      // Menu Open
      mobileMenu.classList.remove('opacity-0', 'pointer-events-none');
      mobileMenu.classList.add('opacity-100');
      // Staggered reveal of links
      menuLinks.forEach((link, i) => {
        link.style.transform = 'translateY(0)';
        link.style.opacity = '1';
        link.style.transition = `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.1 + 0.2}s`;
      });
    } else {
      // X morph to hamburger
      line1.style.transform = 'translateY(0) rotate(0)';
      line2.style.transform = 'translateY(0) rotate(0)';
      // Menu Close
      mobileMenu.classList.remove('opacity-100');
      mobileMenu.classList.add('opacity-0', 'pointer-events-none');
      // Reset link styles
      menuLinks.forEach((link) => {
        link.style.transform = 'translateY(20px)';
        link.style.opacity = '0';
        link.style.transition = 'none';
      });
    }
  }

  menuBtn.addEventListener('click', toggleMenu);
  
  // Close menu when links are clicked
  menuLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (isOpen) toggleMenu();
    });
  });
}

/* 3. Before / After Slider Control */
function initBeforeAfterSlider() {
  const container = document.querySelector('.comparison-slider');
  if (!container) return;
  
  const resizeImg = container.querySelector('.slider-resize');
  const handle = container.querySelector('.slider-handle');
  
  let isDragging = false;
  
  function updateSlider(clientX) {
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    
    // Bounds check
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    
    // Update widths and positions
    resizeImg.style.width = `${percentage}%`;
    handle.style.left = `${percentage}%`;
  }
  
  // Mouse Events
  handle.addEventListener('mousedown', () => { isDragging = true; });
  window.addEventListener('mouseup', () => { isDragging = false; });
  
  container.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    updateSlider(e.clientX);
  });
  
  // Touch Events for Mobile
  handle.addEventListener('touchstart', () => { isDragging = true; });
  window.addEventListener('touchend', () => { isDragging = false; });
  
  container.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    updateSlider(e.touches[0].clientX);
  });
  
  // Click on slider wrapper to snap to position
  container.addEventListener('click', (e) => {
    if (e.target === handle || handle.contains(e.target)) return;
    updateSlider(e.clientX);
  });
}

/* 4. Scroll Entry Animations (IntersectionObserver) */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('.reveal-fade-up');
  if (animatedElements.length === 0) return;
  
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };
  
  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve once animated
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  animatedElements.forEach(element => {
    observer.observe(element);
  });
}

/* 5. Animated Stats Counter */
function initStatsCounter() {
  const statsSection = document.getElementById('stats-section');
  const counters = document.querySelectorAll('.stat-counter');
  if (!statsSection || counters.length === 0) return;
  
  let started = false;
  
  const observer = new IntersectionObserver((entries) => {
    const [entry] = entries;
    if (entry.isIntersecting && !started) {
      started = true;
      counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        const suffix = counter.getAttribute('data-suffix') || '';
        let count = 0;
        const duration = 2000; // 2 seconds
        const increment = target / (duration / 16); // ~60fps
        
        const updateCount = () => {
          count += increment;
          if (count < target) {
            counter.innerText = Math.floor(count).toLocaleString() + suffix;
            requestAnimationFrame(updateCount);
          } else {
            counter.innerText = target.toLocaleString() + suffix;
          }
        };
        
        updateCount();
      });
    }
  }, { threshold: 0.5 });
  
  observer.observe(statsSection);
}

/* 6. Booking System Handler */
function initBookingSystem() {
  const form = document.getElementById('booking-form');
  const confirmationModal = document.getElementById('booking-confirmation');
  const confirmBtn = document.getElementById('close-confirmation');
  
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get fields
    const nombre = document.getElementById('name').value.trim();
    const telefono = document.getElementById('phone').value.trim();
    const servicio = document.getElementById('service').value;
    const fecha = document.getElementById('date').value;
    const hora = document.getElementById('time').value;
    
    if (!nombre || !telefono || !servicio || !fecha || !hora) {
      const currentLang = document.documentElement.lang || 'es';
      const msg = (translations[currentLang] && translations[currentLang]['toast.fill_all']) 
                  ? translations[currentLang]['toast.fill_all'] 
                  : 'Por favor complete todos los campos.';
      showToast(msg, 'error');
      return;
    }
    
    // Simulate booking save
    const bookingDetails = { nombre, telefono, servicio, fecha, hora };
    localStorage.setItem('last_booking', JSON.stringify(bookingDetails));
    
    // Format date for better readability
    const formattedDate = new Date(fecha).toLocaleDateString('es-ES', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    
    // Populate Modal Info
    document.getElementById('conf-name').innerText = nombre;
    document.getElementById('conf-service').innerText = servicio;
    document.getElementById('conf-datetime').innerText = `${formattedDate} a las ${hora} hs`;
    
    // Show Modal
    confirmationModal.classList.remove('opacity-0', 'pointer-events-none');
    confirmationModal.classList.add('opacity-100');
    
    // Configure WhatsApp redirect
    const sendWhatsAppBtn = document.getElementById('send-whatsapp-booking');
    if (sendWhatsAppBtn) {
      sendWhatsAppBtn.onclick = () => {
        const phoneBarberia = '555399529077'; // Barber's phone
        const text = `¡Hola Barbería Flow! Me gustaría reservar una cita.%0A%0A*Detalles de la Reserva:*%0A👤 *Nombre:* ${nombre}%0A📞 *Teléfono:* ${telefono}%0A💈 *Servicio:* ${servicio}%0A📅 *Fecha:* ${formattedDate}%0A🕒 *Hora:* ${hora} hs%0A%0A¡Muchas gracias!`;
        window.open(`https://wa.me/${phoneBarberia}?text=${text}`, '_blank');
      };
    }
    
    form.reset();
  });
  
  if (confirmBtn && confirmationModal) {
    confirmBtn.addEventListener('click', () => {
      confirmationModal.classList.remove('opacity-100');
      confirmationModal.classList.add('opacity-0', 'pointer-events-none');
    });
  }
}

/* Helper: Toast Notifications */
function showToast(message, type = 'success') {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed bottom-8 right-8 z-50 flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(toastContainer);
  }
  
  const toast = document.createElement('div');
  toast.className = `px-6 py-3 rounded-full shadow-2xl border backdrop-blur-md transition-all duration-500 transform translate-y-4 opacity-0 flex items-center gap-3 pointer-events-auto ${
    type === 'success' 
      ? 'bg-zinc-900/90 border-[#c5a880]/30 text-white' 
      : 'bg-red-950/90 border-red-500/30 text-red-200'
  }`;
  
  const icon = type === 'success' 
    ? '<i class="ph-light ph-check-circle text-[#c5a880]"></i>' 
    : '<i class="ph-light ph-warning-circle text-red-400"></i>';
    
  toast.innerHTML = `${icon} <span class="text-sm font-medium">${message}</span>`;
  toastContainer.appendChild(toast);
  
  // Animation triggering
  setTimeout(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  }, 10);
  
  // Autodestroy toast
  setTimeout(() => {
    toast.classList.add('translate-y-4', 'opacity-0');
    setTimeout(() => {
      toast.remove();
    }, 500);
  }, 4000);
}

/* 7. Automatic Dark Mode with manual toggle override */
function initDarkMode() {
  const toggleBtn = document.getElementById('dark-mode-toggle');
  if (!toggleBtn) return;
  
  // Site is dark-locked, but this allows toggle state management if user requests it later
  // For now, it enforces the premium dark styling
  document.documentElement.classList.add('dark');
}

/* 8. Gallery Interactive Filtering */
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  
  if (filterBtns.length === 0 || galleryItems.length === 0) return;
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Active Button Styling
      filterBtns.forEach(b => b.classList.remove('bg-[#c5a880]', 'text-black'));
      filterBtns.forEach(b => b.classList.add('bg-zinc-900', 'text-white/70'));
      
      btn.classList.remove('bg-zinc-900', 'text-white/70');
      btn.classList.add('bg-[#c5a880]', 'text-black');
      
      const filter = btn.getAttribute('data-filter');
      
      galleryItems.forEach(item => {
        const categories = item.getAttribute('data-category').split(' ');
        
        if (filter === 'all' || categories.includes(filter)) {
          item.style.display = 'block';
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.9)';
          setTimeout(() => {
            item.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* 9. Service Worker for PWA Offline Support */
function initServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('Service Worker registrado con éxito:', reg.scope))
        .catch(err => console.error('Error al registrar Service Worker:', err));
    });
  }
}

/* 10. i18n Language System */
function initI18n() {
  const defaultLang = 'es';
  const savedLang = localStorage.getItem('app_lang') || defaultLang;
  
  // Set initial language
  setLanguage(savedLang);
  
  // Dropdown toggle logic
  const langPickerBtn = document.getElementById('lang-picker-btn');
  const langPickerDropdown = document.getElementById('lang-picker-dropdown');
  let isDropdownOpen = false;
  
  if (langPickerBtn && langPickerDropdown) {
    langPickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isDropdownOpen = !isDropdownOpen;
      if (isDropdownOpen) {
        langPickerDropdown.classList.remove('opacity-0', 'pointer-events-none', 'scale-95');
        langPickerDropdown.classList.add('opacity-100', 'scale-100');
      } else {
        langPickerDropdown.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
        langPickerDropdown.classList.remove('opacity-100', 'scale-100');
      }
    });
    
    // Close on outside click
    document.addEventListener('click', () => {
      if (isDropdownOpen) {
        isDropdownOpen = false;
        langPickerDropdown.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
        langPickerDropdown.classList.remove('opacity-100', 'scale-100');
      }
    });
  }

  // Desktop Options
  const langOptions = document.querySelectorAll('.lang-option');
  langOptions.forEach(option => {
    option.addEventListener('click', () => {
      const lang = option.getAttribute('data-lang');
      setLanguage(lang);
    });
  });
  
  // Mobile Options
  const mobileOptions = document.querySelectorAll('.lang-option-mobile');
  mobileOptions.forEach(option => {
    option.addEventListener('click', () => {
      const lang = option.getAttribute('data-lang');
      setLanguage(lang);
    });
  });
}

function setLanguage(lang) {
  if (typeof translations === 'undefined' || !translations[lang]) return;
  
  // Save preference
  localStorage.setItem('app_lang', lang);
  
  // Update UI Selectors
  const flagMap = { 'es': '🇪🇸', 'en': '🇺🇸', 'pt': '🇧🇷' };
  const nameMap = { 'es': 'ES', 'en': 'EN', 'pt': 'PT' };
  
  const activeFlag = document.getElementById('lang-picker-active-flag');
  const activeName = document.getElementById('lang-picker-active-name');
  
  if (activeFlag) activeFlag.textContent = flagMap[lang];
  if (activeName) activeName.textContent = nameMap[lang];
  
  // Update mobile selector active states
  const mobileOptions = document.querySelectorAll('.lang-option-mobile');
  mobileOptions.forEach(opt => {
    if (opt.getAttribute('data-lang') === lang) {
      opt.classList.remove('border-white/5', 'bg-zinc-900/60', 'text-white/70');
      opt.classList.add('border-brand-accent', 'bg-zinc-900', 'text-white');
    } else {
      opt.classList.add('border-white/5', 'bg-zinc-900/60', 'text-white/70');
      opt.classList.remove('border-brand-accent', 'bg-zinc-900', 'text-white');
    }
  });

  // Apply translations with a smooth fade effect
  const elements = document.querySelectorAll('[data-i18n]');
  
  // Add quick fade out
  elements.forEach(el => {
    el.style.transition = 'opacity 0.3s ease';
    el.style.opacity = '0';
  });
  
  setTimeout(() => {
    elements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[lang][key]) {
        // Handle input placeholders specifically
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          if (el.hasAttribute('placeholder')) {
             el.placeholder = translations[lang][key];
          }
        } else {
          // InnerHTML to support <br> tags in translation strings
          el.innerHTML = translations[lang][key];
        }
      }
      el.style.opacity = '1';
    });
  }, 300);
  
  // Update document language
  document.documentElement.lang = lang;
}
