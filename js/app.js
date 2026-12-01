/**
 * LankaRide Negombo - Sprint 1 Application Logic
 * Mobile-first, zero-build vanilla JS with live currency toggle & booking modal
 */

const USD_TO_LKR_RATE = 300;
let currentCurrency = 'USD'; // 'USD' or 'LKR'
let activeCategoryFilter = 'all';

// Fleet Data (4-Bike Showcase)
const FLEET_DATA = [
  {
    id: 'dio-110',
    name: 'Honda Dio 110 CC',
    category: 'scooter',
    categoryLabel: 'Automatic Scooter',
    badge: 'Airport Best Seller',
    tagline: 'Lightweight, nimble & effortless for beach hopping and coastal roads.',
    engine: '110 CC Fuel Injection',
    transmission: 'Automatic (Twist & Go)',
    mileage: '48 km/L',
    storage: '18L Under-seat Box',
    priceUsdDaily: 8,
    priceUsdWeekly: 50,
    // Reliable high-res Unsplash motorbike/scooter images
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    features: ['2 Clean Helmets Included', 'Phone Mount + USB Charger', 'Third-Party Road Insurance']
  },
  {
    id: 'ntorq-125',
    name: 'TVS NTORQ 125 CC',
    category: 'scooter',
    categoryLabel: 'Sporty Smart Scooter',
    badge: 'Hill Climb Champ',
    tagline: 'More power, sharper braking, and Bluetooth display for hill station trips.',
    engine: '125 CC 3-Valve Engine',
    transmission: 'Automatic (CVT Sport)',
    mileage: '45 km/L',
    storage: '22L Helmet Trunk',
    priceUsdDaily: 10,
    priceUsdWeekly: 63,
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
    features: ['Front Wave Disc Brake', 'Digital LCD Cluster', '2 Helmets + Luggage Hooks']
  },
  {
    id: 'xpulse-200',
    name: 'Hero XPulse 200 CC 4V',
    category: 'adventure',
    categoryLabel: 'Dual-Sport Adventure',
    badge: 'Island Trail Explorer',
    tagline: 'High clearance and dual-sport suspension for Ella, Knuckles & rough terrain.',
    engine: '200 CC 4-Valve Oil Cooled',
    transmission: '5-Speed Manual',
    mileage: '38 km/L',
    storage: 'Heavy-Duty Rear Luggage Rack',
    priceUsdDaily: 16,
    priceUsdWeekly: 100,
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    features: ['220mm Ground Clearance', 'Dual-Purpose Enduro Tyres', 'Pannier / Luggage Straps']
  },
  {
    id: 'classic-350',
    name: 'Royal Enfield Classic 350 CC',
    category: 'cruiser',
    categoryLabel: 'Retro Classic Cruiser',
    badge: 'Iconic Touring Heritage',
    tagline: 'Signature thump and relaxed riding posture for Sri Lanka’s coastal highways.',
    engine: '349 CC J-Series Single',
    transmission: '5-Speed Manual',
    mileage: '32 km/L',
    storage: 'Touring Saddlebag Mounts',
    priceUsdDaily: 22,
    priceUsdWeekly: 140,
    image: 'https://images.unsplash.com/photo-1558980664-3a031cf67ea8?auto=format&fit=crop&w=800&q=80',
    features: ['Dual-Channel ABS System', 'Plush Touring Seats', 'Iconic Vintage Aesthetics']
  }
];

// Helper: Format Currency
function formatCurrency(amountUsd, currency = currentCurrency) {
  if (currency === 'LKR') {
    const lkr = Math.round(amountUsd * USD_TO_LKR_RATE);
    return `Rs ${lkr.toLocaleString()}`;
  }
  return `$${amountUsd}`;
}

// Render Fleet Grid
function renderFleet() {
  const container = document.getElementById('fleet-container');
  if (!container) return;

  const filteredBikes = activeCategoryFilter === 'all' 
    ? FLEET_DATA 
    : FLEET_DATA.filter(b => b.category === activeCategoryFilter);

  container.innerHTML = filteredBikes.map(bike => {
    const dailyPrice = formatCurrency(bike.priceUsdDaily);
    const weeklyPrice = formatCurrency(bike.priceUsdWeekly);
    const dailyWeeklyEquivalent = formatCurrency(Math.round(bike.priceUsdWeekly / 7));

    return `
      <div class="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col group border border-white/10 hover:border-amber-500/40 transition-all duration-300" data-bike-id="${bike.id}">
        <!-- Image & Badges -->
        <div class="bike-img-wrap h-56 sm:h-64 relative w-full bg-slate-900">
          <img 
            src="${bike.image}" 
            alt="${bike.name}" 
            class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80';"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
          
          <!-- Badges -->
          <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-10">
            <span class="px-2.5 py-1 text-[10px] sm:text-[11px] font-bold rounded-lg bg-amber-500 text-slate-950 shadow-md tracking-wide uppercase shrink-0">
              ${bike.categoryLabel}
            </span>
            <span class="px-2 py-0.5 text-[10px] font-medium rounded-lg bg-slate-950/85 text-amber-300 border border-amber-500/30 backdrop-blur-md truncate">
              ${bike.badge}
            </span>
          </div>

          <!-- Bottom Image Title -->
          <div class="absolute bottom-3 left-4 right-4">
            <h3 class="text-xl font-bold text-white tracking-tight">${bike.name}</h3>
          </div>
        </div>

        <!-- Card Body -->
        <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
          <p class="text-sm text-slate-300 leading-relaxed min-h-[40px]">${bike.tagline}</p>

          <!-- Bike Key Specs -->
          <div class="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs">
            <div class="flex items-center space-x-2 text-slate-300">
              <i data-lucide="gauge" class="w-4 h-4 text-amber-400 shrink-0"></i>
              <span class="truncate">${bike.engine}</span>
            </div>
            <div class="flex items-center space-x-2 text-slate-300">
              <i data-lucide="cog" class="w-4 h-4 text-amber-400 shrink-0"></i>
              <span class="truncate">${bike.transmission}</span>
            </div>
            <div class="flex items-center space-x-2 text-slate-300">
              <i data-lucide="fuel" class="w-4 h-4 text-amber-400 shrink-0"></i>
              <span class="truncate">${bike.mileage}</span>
            </div>
            <div class="flex items-center space-x-2 text-slate-300">
              <i data-lucide="briefcase" class="w-4 h-4 text-amber-400 shrink-0"></i>
              <span class="truncate">${bike.storage}</span>
            </div>
          </div>

          <!-- Inclusions List -->
          <ul class="space-y-1.5 text-xs text-slate-400">
            ${bike.features.map(f => `
              <li class="flex items-center space-x-2">
                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-400 shrink-0"></i>
                <span>${f}</span>
              </li>
            `).join('')}
          </ul>

          <!-- Pricing Section -->
          <div class="pt-3 border-t border-white/10 flex items-end justify-between">
            <div>
              <div class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Standard Daily Rate</div>
              <div class="flex items-baseline space-x-1.5">
                <span class="text-2xl sm:text-3xl font-extrabold text-white price-display" data-base-usd="${bike.priceUsdDaily}">
                  ${dailyPrice}
                </span>
                <span class="text-xs text-slate-400">/ day</span>
              </div>
            </div>

            <div class="text-right">
              <span class="inline-block px-2 py-0.5 text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-md">
                Weekly: <span class="price-display-weekly" data-base-usd="${bike.priceUsdWeekly}">${weeklyPrice}</span>
              </span>
              <div class="text-[10px] text-slate-400 mt-0.5">(~${dailyWeeklyEquivalent}/day)</div>
            </div>
          </div>

          <!-- Action Button -->
          <button 
            type="button" 
            onclick="openBookingModal('${bike.id}')"
            class="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 active:scale-[0.99] transition-all flex items-center justify-center space-x-2"
          >
            <span>Select & Book</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Toggle Currency (USD <-> LKR)
function setCurrency(currency) {
  if (currentCurrency === currency) return;
  currentCurrency = currency;

  // Update navbar toggle buttons visual state
  const toggles = document.querySelectorAll('.currency-toggle-btn');
  toggles.forEach(btn => {
    const isTarget = btn.getAttribute('data-currency') === currency;
    if (isTarget) {
      btn.classList.add('bg-amber-500', 'text-slate-950', 'font-bold', 'shadow-md');
      btn.classList.remove('text-slate-400', 'hover:text-white');
    } else {
      btn.classList.remove('bg-amber-500', 'text-slate-950', 'font-bold', 'shadow-md');
      btn.classList.add('text-slate-400', 'hover:text-white');
    }
  });

  // Animate and update all prices in fleet
  document.querySelectorAll('.price-display').forEach(el => {
    const usd = parseFloat(el.getAttribute('data-base-usd'));
    el.textContent = formatCurrency(usd, currency);
    el.classList.add('price-updating');
    setTimeout(() => el.classList.remove('price-updating'), 350);
  });

  document.querySelectorAll('.price-display-weekly').forEach(el => {
    const usd = parseFloat(el.getAttribute('data-base-usd'));
    el.textContent = formatCurrency(usd, currency);
  });

  // If modal is open, re-render modal calculations
  const modal = document.getElementById('booking-modal');
  if (modal && !modal.classList.contains('hidden') && activeModalBike) {
    updateModalPricing(activeModalBike);
  }
}

// Category filter handling
function setCategoryFilter(category) {
  activeCategoryFilter = category;
  document.querySelectorAll('.fleet-filter-btn').forEach(btn => {
    const cat = btn.getAttribute('data-category');
    if (cat === category) {
      btn.classList.add('bg-amber-500', 'text-slate-950', 'shadow-amber-500/20');
      btn.classList.remove('bg-slate-800/80', 'text-slate-300', 'hover:bg-slate-700');
    } else {
      btn.classList.remove('bg-amber-500', 'text-slate-950', 'shadow-amber-500/20');
      btn.classList.add('bg-slate-800/80', 'text-slate-300', 'hover:bg-slate-700');
    }
  });
  renderFleet();
}

// Modal State
let activeModalBike = null;

function openBookingModal(bikeId) {
  const bike = FLEET_DATA.find(b => b.id === bikeId);
  if (!bike) return;
  activeModalBike = bike;

  const modal = document.getElementById('booking-modal');
  if (!modal) return;

  // Populate modal fields
  document.getElementById('modal-bike-name').textContent = bike.name;
  document.getElementById('modal-bike-category').textContent = bike.categoryLabel;
  document.getElementById('modal-bike-img').src = bike.image;
  document.getElementById('modal-bike-engine').textContent = bike.engine;
  document.getElementById('modal-bike-transmission').textContent = bike.transmission;

  // Sync dates from search bar if available
  const pickupDateInput = document.getElementById('search-pickup-date');
  const dropoffDateInput = document.getElementById('search-dropoff-date');
  const locationSelect = document.getElementById('search-location');

  const pickup = pickupDateInput ? pickupDateInput.value : '';
  const dropoff = dropoffDateInput ? dropoffDateInput.value : '';
  const location = locationSelect ? locationSelect.value : 'Negombo Beach Hub (Default)';

  document.getElementById('modal-pickup-location').textContent = location;
  document.getElementById('modal-pickup-dates').textContent = (pickup && dropoff) 
    ? `${pickup} to ${dropoff}` 
    : 'Flexible Dates (Select on WhatsApp)';

  updateModalPricing(bike);

  // Setup WhatsApp CTA href
  updateWhatsAppLink(bike, location, pickup, dropoff);

  modal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function closeBookingModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

function updateModalPricing(bike) {
  const pickupDateInput = document.getElementById('search-pickup-date');
  const dropoffDateInput = document.getElementById('search-dropoff-date');
  let days = 3; // sensible default

  if (pickupDateInput && dropoffDateInput && pickupDateInput.value && dropoffDateInput.value) {
    const pDate = new Date(pickupDateInput.value);
    const dDate = new Date(dropoffDateInput.value);
    const diffTime = dDate - pDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 0) days = diffDays;
  }

  // Calculate estimated total (if >= 7 days apply weekly discount rate)
  let estUsd = 0;
  if (days >= 7) {
    const weeks = Math.floor(days / 7);
    const remDays = days % 7;
    estUsd = (weeks * bike.priceUsdWeekly) + (remDays * bike.priceUsdDaily);
  } else {
    estUsd = days * bike.priceUsdDaily;
  }

  document.getElementById('modal-duration-badge').textContent = `${days} Days Rental`;
  document.getElementById('modal-daily-rate').textContent = `${formatCurrency(bike.priceUsdDaily)} / day`;
  document.getElementById('modal-weekly-rate').textContent = `${formatCurrency(bike.priceUsdWeekly)} / week`;
  document.getElementById('modal-est-total').textContent = formatCurrency(estUsd);
}

function updateWhatsAppLink(bike, location, pickup, dropoff) {
  const btn = document.getElementById('modal-whatsapp-btn');
  if (!btn) return;

  const phone = '94771234567'; // LankaRide Negombo WhatsApp Hub
  const daysText = (pickup && dropoff) ? `Dates: ${pickup} to ${dropoff}` : 'Dates: Upcoming trip to Sri Lanka';
  const text = `Hi LankaRide Negombo! 🌴\nI would like to reserve the *${bike.name}* (${bike.categoryLabel}).\n- Pickup Location: ${location}\n- ${daysText}\n- Currency: ${currentCurrency}\n\nPlease confirm availability and permit requirements! Thank you.`;

  btn.href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

// Quick Search Bar Handling
function setupQuickSearch() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date(tomorrow);
  nextWeek.setDate(nextWeek.getDate() + 4);

  const formatDate = (d) => d.toISOString().split('T')[0];

  const pickupInput = document.getElementById('search-pickup-date');
  const dropoffInput = document.getElementById('search-dropoff-date');

  if (pickupInput && !pickupInput.value) {
    pickupInput.value = formatDate(tomorrow);
    pickupInput.min = formatDate(today);
  }

  if (dropoffInput && !dropoffInput.value) {
    dropoffInput.value = formatDate(nextWeek);
    dropoffInput.min = formatDate(tomorrow);
  }

  const searchForm = document.getElementById('quick-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fleetSection = document.getElementById('fleet');
      if (fleetSection) {
        fleetSection.scrollIntoView({ behavior: 'smooth' });
      }

      // Flash toast notification
      showToast(`Showing bikes ready for pickup at ${document.getElementById('search-location').value}!`);
    });
  }
}

// Toast notification helper
function showToast(message) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'fixed bottom-5 right-5 z-50 bg-slate-900 border border-amber-500/50 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center space-x-3 transition-opacity duration-300 transform translate-y-0 opacity-0 pointer-events-none';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <i data-lucide="sparkles" class="w-5 h-5 text-amber-400"></i>
    <span class="text-sm font-medium">${message}</span>
  `;
  if (window.lucide) window.lucide.createIcons();

  toast.classList.remove('opacity-0', 'pointer-events-none');
  toast.classList.add('opacity-100');

  setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0', 'pointer-events-none');
  }, 3500);
}

// Mobile Menu Toggle
function setupMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const closeBtn = document.getElementById('mobile-menu-close');
  const drawer = document.getElementById('mobile-drawer');

  if (!menuBtn || !drawer) return;

  const toggle = (show) => {
    if (show) {
      drawer.classList.remove('translate-x-full');
      drawer.classList.add('translate-x-0');
      document.body.classList.add('overflow-hidden');
    } else {
      drawer.classList.remove('translate-x-0');
      drawer.classList.add('translate-x-full');
      document.body.classList.remove('overflow-hidden');
    }
  };

  menuBtn.addEventListener('click', () => toggle(true));
  if (closeBtn) closeBtn.addEventListener('click', () => toggle(false));

  // Close on link click
  drawer.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => toggle(false));
  });
}

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  renderFleet();
  setupQuickSearch();
  setupMobileMenu();

  // Close modal on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBookingModal();
  });
});
