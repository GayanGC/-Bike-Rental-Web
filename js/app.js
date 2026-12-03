/**
 * Yucey Bike Rentals - Production Application Logic ("Your Island. Your Way.")
 * Zero-build vanilla JS with interactive booking calculator, delivery fee calculation,
 * weekly discount pricing, optional add-ons, live USD/LKR toggle, and WhatsApp checkout.
 */

const USD_TO_LKR_RATE = 300;
const WHATSAPP_NUMBER = '94771234567';
let currentCurrency = 'USD'; // 'USD' or 'LKR'
let activeCategoryFilter = 'all';

// Delivery Fees by Pickup / Drop-off Location (USD)
const DELIVERY_LOCATIONS = {
  'Negombo Area': 0,
  'Bandaranaike International Airport (BIA)': 0,
  'Colombo City': 5
};

// Fleet Data (Official 4-Bike Catalog)
const FLEET_DATA = [
  {
    id: 'dio-110',
    name: 'Honda Dio 110',
    category: 'scooter',
    categoryLabel: '110cc Automatic Scooter',
    badge: 'Negombo Beach & Town Cruising',
    tagline: 'Light, reliable twist-and-go scooter — effortless for Negombo beach, town shops, and coastal runs.',
    engine: '110cc Fuel Injection',
    transmission: 'Automatic CVT',
    mileage: '48 km/L',
    storage: '18L Under-seat',
    priceUsdDaily: 8,
    priceUsdWeekly: 49,
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    features: ['2 Clean DOT Helmets', 'Phone Mount + USB Port', 'Third-Party Insurance']
  },
  {
    id: 'ntorq-125',
    name: 'TVS NTORQ 125',
    category: 'scooter',
    categoryLabel: '125cc Sport Scooter',
    badge: 'Digital Console & Two-Rider Torque',
    tagline: 'Digital console and punchy 125cc torque — great for two riders heading into town or inland hills.',
    engine: '125cc 3-Valve',
    transmission: 'Automatic CVT',
    mileage: '45 km/L',
    storage: '22L Helmet Box',
    priceUsdDaily: 11,
    priceUsdWeekly: 66,
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
    features: ['Digital Instrument Cluster', 'Front Disc Brake', '2 Helmets + Bag Hooks']
  },
  {
    id: 'fz-150',
    name: 'Yamaha FZ 150 / 160',
    category: 'street',
    categoryLabel: '150cc–160cc Street Naked',
    badge: 'Agile Coastal & Hill Handling',
    tagline: 'Responsive 5-speed street naked with nimble handling for winding hill country passes and open coastal roads.',
    engine: '150cc–160cc Single',
    transmission: '5-Speed Manual',
    mileage: '42 km/L',
    storage: 'Tank / Rear Tie-Downs',
    priceUsdDaily: 18,
    priceUsdWeekly: 110,
    image: 'https://images.unsplash.com/photo-1558980664-3a031cf67ea8?auto=format&fit=crop&w=800&q=80',
    features: ['Wide Radial Rear Tyre', 'Front & Rear Disc Brakes', '2 Helmets + Phone Mount']
  },
  {
    id: 'pcx-125',
    name: 'Honda PCX 125',
    category: 'scooter',
    categoryLabel: '125cc Maxi-Scooter',
    badge: 'Long-Distance Comfort & Storage',
    tagline: 'Premium maxi-scooter ergonomics, plush seating, and generous under-seat storage for multi-day island tours.',
    engine: '125cc eSP Liquid-Cooled',
    transmission: 'Automatic V-Matic',
    mileage: '44 km/L',
    storage: '30L Maxi Under-seat',
    priceUsdDaily: 22,
    priceUsdWeekly: 135,
    image: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?auto=format&fit=crop&w=800&q=80',
    features: ['30L Luggage Bay', 'Long-Trip Windscreen & Seat', '2 Helmets + USB Charger']
  }
];

// Optional Add-Ons Configuration
const ADDONS_CONFIG = [
  { id: 'helmet', checkboxId: 'addon-helmet', label: 'Extra Sanitized Helmet', priceUsd: 0, type: 'free' },
  { id: 'cdw', checkboxId: 'addon-cdw', label: 'Full CDW Insurance', priceUsd: 4, type: 'daily' },
  { id: 'rack', checkboxId: 'addon-rack', label: 'Surfboard / Luggage Rack', priceUsd: 2, type: 'daily' },
  { id: 'aac', checkboxId: 'addon-aac', label: 'AAC Driving Permit Fast-Track', priceUsd: 30, type: 'flat' }
];

// Modal & Booking State
let activeModalBike = FLEET_DATA[0];
let activeBookingRef = '#YBR-4821';

// Helper: Format Currency
function formatCurrency(amountUsd, currency = currentCurrency) {
  if (currency === 'LKR') {
    const lkr = Math.round(amountUsd * USD_TO_LKR_RATE);
    return `Rs ${lkr.toLocaleString()}`;
  }
  return `$${amountUsd}`;
}

// Helper: Generate unique Booking Reference ID (e.g., #YBR-4821)
function generateBookingRef() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#YBR-${num}`;
}

// Helper: Parse YYYY-MM-DD safely in local time
function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatDateInput(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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
      <article class="yucey-card yucey-card-hover rounded-2xl overflow-hidden flex flex-col group" data-bike-id="${bike.id}">
        <!-- Image & Category -->
        <div class="bike-img-wrap h-52 sm:h-56 relative w-full border-b border-[#E5D9C5]">
          <img 
            src="${bike.image}" 
            alt="${bike.name}" 
            class="w-full h-full object-cover object-center"
            loading="lazy"
            onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80';"
          />

          <!-- Top-left Category Chip -->
          <div class="absolute top-3 left-3 z-10">
            <span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-[#0B3B3C] text-[#F4B43A] shadow-sm tracking-wide uppercase">
              ${bike.categoryLabel}
            </span>
          </div>
        </div>

        <!-- Catalog Sheet Body -->
        <div class="p-5 flex-1 flex flex-col justify-between space-y-4 bg-white">
          <div class="space-y-2">
            <!-- Real-world suitability tag -->
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#FAF4EA] text-[#1E7E7D] border border-[#E5D9C5] text-[11px] font-semibold">
              <i data-lucide="map-pin" class="w-3 h-3"></i>
              <span>${bike.badge}</span>
            </span>

            <h3 class="text-lg font-extrabold text-[#0B3B3C] tracking-tight font-heading">${bike.name}</h3>
            <p class="text-xs text-[#0B3B3C]/75 leading-relaxed min-h-[36px]">${bike.tagline}</p>
          </div>

          <!-- Compact Catalog Specs Table -->
          <div class="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#FAF4EA] border border-[#E5D9C5] text-[11px]">
            <div class="flex items-center space-x-1.5 text-[#0B3B3C]">
              <i data-lucide="gauge" class="w-3.5 h-3.5 text-[#1E7E7D] shrink-0"></i>
              <span class="truncate font-medium">${bike.engine}</span>
            </div>
            <div class="flex items-center space-x-1.5 text-[#0B3B3C]">
              <i data-lucide="cog" class="w-3.5 h-3.5 text-[#1E7E7D] shrink-0"></i>
              <span class="truncate font-medium">${bike.transmission}</span>
            </div>
            <div class="flex items-center space-x-1.5 text-[#0B3B3C]">
              <i data-lucide="fuel" class="w-3.5 h-3.5 text-[#1E7E7D] shrink-0"></i>
              <span class="truncate font-medium">${bike.mileage}</span>
            </div>
            <div class="flex items-center space-x-1.5 text-[#0B3B3C]">
              <i data-lucide="briefcase" class="w-3.5 h-3.5 text-[#1E7E7D] shrink-0"></i>
              <span class="truncate font-medium">${bike.storage}</span>
            </div>
          </div>

          <!-- Included Gear -->
          <ul class="space-y-1 text-[11px] text-[#0B3B3C]/80">
            ${bike.features.map(f => `
              <li class="flex items-center space-x-1.5">
                <i data-lucide="check" class="w-3.5 h-3.5 text-[#1E7E7D] shrink-0"></i>
                <span>${f}</span>
              </li>
            `).join('')}
          </ul>

          <!-- Daily vs Weekly Price Comparison Box -->
          <div class="grid grid-cols-2 rounded-xl border border-[#E5D9C5] overflow-hidden bg-[#FAF4EA]">
            <div class="p-3 border-r border-[#E5D9C5]">
              <div class="text-[10px] text-[#0B3B3C]/65 uppercase tracking-wider font-semibold">Daily Rate</div>
              <div class="flex items-baseline space-x-1 mt-0.5">
                <span class="text-xl font-extrabold text-[#0B3B3C] tabular-nums price-display" data-base-usd="${bike.priceUsdDaily}">
                  ${dailyPrice}
                </span>
                <span class="text-[11px] text-[#0B3B3C]/65">/day</span>
              </div>
            </div>
            <div class="p-3 bg-[#FFF8EB]">
              <div class="text-[10px] text-[#0B3B3C] uppercase tracking-wider font-bold">7+ Days Weekly</div>
              <div class="flex items-baseline space-x-1 mt-0.5">
                <span class="text-lg font-extrabold text-[#1E7E7D] tabular-nums price-display-weekly" data-base-usd="${bike.priceUsdWeekly}">
                  ${weeklyPrice}
                </span>
              </div>
              <div class="text-[10px] text-[#0B3B3C]/70 tabular-nums weekly-equiv-display" data-base-usd="${Math.round(bike.priceUsdWeekly / 7)}">(~${dailyWeeklyEquivalent}/day)</div>
            </div>
          </div>

          <!-- Action Button -->
          <button 
            type="button" 
            onclick="openBookingModal('${bike.id}')"
            class="w-full py-3 px-4 rounded-full font-bold text-xs sm:text-sm bg-[#F4B43A] hover:bg-[#e3a227] text-[#0B3B3C] shadow-sm active:scale-[0.99] transition-colors flex items-center justify-center space-x-2"
          >
            <span>Select &amp; Book</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </div>
      </article>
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

  // Update all currency toggle buttons visual state (navbar, mobile, modal)
  document.querySelectorAll('.currency-toggle-btn').forEach(btn => {
    const isTarget = btn.getAttribute('data-currency') === currency;
    if (isTarget) {
      btn.classList.add('bg-[#F4B43A]', 'text-[#0B3B3C]', 'font-bold');
      btn.classList.remove('text-[#FAF4EA]/85', 'text-[#FAF4EA]', 'text-[#0B3B3C]/70', 'hover:text-white', 'hover:text-[#0B3B3C]', 'font-medium');
    } else {
      btn.classList.remove('bg-[#F4B43A]', 'text-[#0B3B3C]', 'font-bold');
      // Preserve dark-context vs light-context inactive color cleanly
      const inLightContainer = btn.closest('#booking-modal') || btn.closest('#mobile-drawer');
      if (inLightContainer) {
        btn.classList.add('text-[#0B3B3C]/70', 'hover:text-[#0B3B3C]', 'font-medium');
      } else {
        btn.classList.add('text-[#FAF4EA]/85', 'hover:text-white', 'font-medium');
      }
    }
  });

  // Update prices in fleet grid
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

  document.querySelectorAll('.weekly-equiv-display').forEach(el => {
    const usd = parseFloat(el.getAttribute('data-base-usd'));
    el.textContent = `(~${formatCurrency(usd, currency)}/day)`;
  });

  // Update modal add-on price labels, location options & bike select options
  updateModalStaticCurrencyLabels();

  // If modal is open, re-render modal calculations
  const modal = document.getElementById('booking-modal');
  if (modal && !modal.classList.contains('hidden') && activeModalBike) {
    recalculateBookingModal();
  }
}

function updateModalStaticCurrencyLabels() {
  document.querySelectorAll('.addon-price-label').forEach(el => {
    const usd = parseFloat(el.getAttribute('data-usd'));
    const type = el.getAttribute('data-type');
    const formatted = formatCurrency(usd, currentCurrency);
    el.textContent = type === 'daily' ? `+${formatted}/day` : `+${formatted} once`;
  });

  const bikeSelect = document.getElementById('modal-bike-select');
  if (bikeSelect) {
    Array.from(bikeSelect.options).forEach(opt => {
      const bike = FLEET_DATA.find(b => b.id === opt.value);
      if (bike) {
        opt.textContent = `${bike.name} — ${bike.categoryLabel} (${formatCurrency(bike.priceUsdDaily)}/day)`;
      }
    });
  }

  const colomboFeeText = formatCurrency(DELIVERY_LOCATIONS['Colombo City'], currentCurrency);
  const heroLoc = document.getElementById('search-location');
  if (heroLoc) {
    Array.from(heroLoc.options).forEach(opt => {
      if (opt.value === 'Colombo City') {
        opt.textContent = `Colombo City — +${colomboFeeText} Delivery Fee`;
      }
    });
  }

  const modalLoc = document.getElementById('modal-pickup-location');
  if (modalLoc) {
    Array.from(modalLoc.options).forEach(opt => {
      if (opt.value === 'Colombo City') {
        opt.textContent = `Colombo City (+${colomboFeeText})`;
      }
    });
  }
}

// Category filter handling
function setCategoryFilter(category) {
  activeCategoryFilter = category;
  document.querySelectorAll('.fleet-filter-btn').forEach(btn => {
    const cat = btn.getAttribute('data-category');
    if (cat === category) {
      btn.classList.add('bg-[#0B3B3C]', 'text-white');
      btn.classList.remove('bg-white', 'text-[#0B3B3C]', 'border', 'border-[#E5D9C5]', 'hover:border-[#1E7E7D]');
    } else {
      btn.classList.remove('bg-[#0B3B3C]', 'text-white');
      btn.classList.add('bg-white', 'text-[#0B3B3C]', 'border', 'border-[#E5D9C5]', 'hover:border-[#1E7E7D]');
    }
  });
  renderFleet();
}

// Apply selected bike visual metadata in modal
function setModalBike(bikeId) {
  const bike = FLEET_DATA.find(b => b.id === bikeId) || FLEET_DATA[0];
  activeModalBike = bike;

  document.getElementById('modal-bike-name').textContent = bike.name;
  document.getElementById('modal-bike-category').textContent = bike.categoryLabel;
  document.getElementById('modal-bike-img').src = bike.image;
  document.getElementById('modal-bike-engine').textContent = bike.engine;
  document.getElementById('modal-bike-transmission').textContent = bike.transmission;

  const bikeSelect = document.getElementById('modal-bike-select');
  if (bikeSelect) bikeSelect.value = bike.id;
}

// Open Booking Modal
function openBookingModal(bikeId = 'dio-110', options = {}) {
  const modal = document.getElementById('booking-modal');
  if (!modal) return;

  // Generate fresh Booking Reference ID (#YBR-XXXX)
  activeBookingRef = generateBookingRef();
  ['modal-booking-ref', 'modal-cta-ref', 'modal-success-ref'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = activeBookingRef;
  });

  // Reset checkout success banner & errors
  document.getElementById('modal-checkout-success')?.classList.add('hidden');
  document.getElementById('modal-form-error')?.classList.add('hidden');
  ['modal-customer-name', 'modal-customer-country', 'modal-customer-phone'].forEach(id => {
    document.getElementById(id)?.classList.remove('input-error');
  });

  // Set bike
  setModalBike(bikeId);
  updateModalStaticCurrencyLabels();

  // Sync location & dates from Quick Search bar
  const heroLocation = document.getElementById('search-location')?.value || 'Negombo Area';
  const heroPickup = document.getElementById('search-pickup-date')?.value || '';
  const heroReturn = document.getElementById('search-dropoff-date')?.value || '';

  const modalLocation = document.getElementById('modal-pickup-location');
  const modalPickup = document.getElementById('modal-pickup-date');
  const modalReturn = document.getElementById('modal-return-date');

  if (modalLocation) {
    modalLocation.value = (heroLocation in DELIVERY_LOCATIONS) ? heroLocation : 'Negombo Area';
  }

  const today = new Date();
  const minStr = formatDateInput(today);

  if (modalPickup) {
    modalPickup.min = minStr;
    modalPickup.value = heroPickup || minStr;
  }

  if (modalReturn) {
    modalReturn.min = modalPickup?.value || minStr;
    if (heroReturn) {
      modalReturn.value = heroReturn;
    } else {
      const fallbackRet = new Date(today);
      fallbackRet.setDate(fallbackRet.getDate() + 4);
      modalReturn.value = formatDateInput(fallbackRet);
    }
  }

  // Reset add-ons and apply any pre-selected add-ons (e.g. from AAC Permit CTA)
  ADDONS_CONFIG.forEach(addon => {
    const cb = document.getElementById(addon.checkboxId);
    if (cb) {
      cb.checked = addon.id === 'aac' ? Boolean(options.precheckAac) : false;
    }
  });

  recalculateBookingModal();

  modal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function openBookingModalFromHero() {
  openBookingModal('dio-110');
}

function openBookingWithPermit() {
  openBookingModal('dio-110', { precheckAac: true });
}

function closeBookingModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

// Compute rental duration, weekly discount, delivery fee, add-ons, and grand total
function calculateBookingBreakdown() {
  const bike = activeModalBike || FLEET_DATA[0];
  const pickupStr = document.getElementById('modal-pickup-date')?.value || '';
  const returnStr = document.getElementById('modal-return-date')?.value || '';
  const location = document.getElementById('modal-pickup-location')?.value || 'Negombo Area';

  const pDate = parseLocalDate(pickupStr);
  const rDate = parseLocalDate(returnStr);

  let diffDays = 0;
  let isValidDates = false;
  if (pDate && rDate) {
    diffDays = Math.round((rDate - pDate) / (1000 * 60 * 60 * 24));
    isValidDates = diffDays >= 1;
  }

  const effectiveDays = isValidDates ? diffDays : 1;

  // Weekly Discount Logic (>= 7 days applies weekly rate)
  const standardCostUsd = effectiveDays * bike.priceUsdDaily;
  let baseRentalUsd = standardCostUsd;
  let weeklySavingsUsd = 0;
  let weeksApplied = 0;
  let remDays = effectiveDays;

  if (effectiveDays >= 7) {
    weeksApplied = Math.floor(effectiveDays / 7);
    remDays = effectiveDays % 7;
    baseRentalUsd = (weeksApplied * bike.priceUsdWeekly) + (remDays * bike.priceUsdDaily);
    weeklySavingsUsd = Math.max(0, standardCostUsd - baseRentalUsd);
  }

  // Delivery Fee Calculation
  const deliveryFeeUsd = DELIVERY_LOCATIONS[location] ?? 0;

  // Add-ons Calculation
  const selectedAddons = [];
  let addonsTotalUsd = 0;

  ADDONS_CONFIG.forEach(addon => {
    const cb = document.getElementById(addon.checkboxId);
    if (cb && cb.checked) {
      let costUsd = 0;
      if (addon.type === 'daily') {
        costUsd = addon.priceUsd * effectiveDays;
      } else if (addon.type === 'flat') {
        costUsd = addon.priceUsd;
      }
      addonsTotalUsd += costUsd;
      selectedAddons.push({ ...addon, costUsd });
    }
  });

  const grandTotalUsd = baseRentalUsd + deliveryFeeUsd + addonsTotalUsd;

  return {
    bike,
    location,
    deliveryFeeUsd,
    pickupStr,
    returnStr,
    isValidDates,
    days: effectiveDays,
    weeksApplied,
    remDays,
    baseRentalUsd,
    weeklySavingsUsd,
    selectedAddons,
    addonsTotalUsd,
    grandTotalUsd
  };
}

// Update UI inside Booking Modal
function recalculateBookingModal() {
  const data = calculateBookingBreakdown();
  const {
    bike,
    location,
    deliveryFeeUsd,
    days,
    isValidDates,
    baseRentalUsd,
    weeklySavingsUsd,
    selectedAddons,
    addonsTotalUsd,
    grandTotalUsd
  } = data;

  // Date error state
  const dateError = document.getElementById('modal-date-error');
  const returnInput = document.getElementById('modal-return-date');
  if (!isValidDates) {
    dateError?.classList.remove('hidden');
    returnInput?.classList.add('input-error');
  } else {
    dateError?.classList.add('hidden');
    returnInput?.classList.remove('input-error');
  }

  // Rates strip
  document.getElementById('modal-daily-rate').textContent = `${formatCurrency(bike.priceUsdDaily)} / day`;
  document.getElementById('modal-weekly-rate').textContent = `${formatCurrency(bike.priceUsdWeekly)} / wk`;

  // Duration & Discount pill
  document.getElementById('modal-duration-badge').textContent = `${days} ${days === 1 ? 'Day' : 'Days'}`;
  const discountPill = document.getElementById('modal-weekly-discount-pill');
  const discountRow = document.getElementById('modal-discount-row');

  if (weeklySavingsUsd > 0) {
    discountPill?.classList.remove('hidden');
    discountRow?.classList.remove('hidden');
    document.getElementById('modal-discount-amount').textContent = `-${formatCurrency(weeklySavingsUsd)}`;
  } else {
    discountPill?.classList.add('hidden');
    discountRow?.classList.add('hidden');
  }

  // Base rental label & cost
  const baseLabel = days >= 7
    ? `Bike Rental (${days} days • Weekly Rate):`
    : `Bike Rental (${days} ${days === 1 ? 'day' : 'days'}):`;
  document.getElementById('modal-base-label').textContent = baseLabel;
  document.getElementById('modal-base-total').textContent = formatCurrency(baseRentalUsd);

  // Delivery fee row
  const deliveryLabel = document.getElementById('modal-delivery-label');
  const deliveryFeeEl = document.getElementById('modal-delivery-fee');
  if (deliveryLabel && deliveryFeeEl) {
    const shortLoc = location === 'Bandaranaike International Airport (BIA)' ? 'BIA Airport' : location;
    deliveryLabel.textContent = `Delivery Fee (${shortLoc}):`;
    if (deliveryFeeUsd === 0) {
      deliveryFeeEl.textContent = 'Free';
      deliveryFeeEl.classList.add('text-[#1E7E7D]');
      deliveryFeeEl.classList.remove('text-[#0B3B3C]');
    } else {
      deliveryFeeEl.textContent = `+${formatCurrency(deliveryFeeUsd)}`;
      deliveryFeeEl.classList.remove('text-[#1E7E7D]');
      deliveryFeeEl.classList.add('text-[#0B3B3C]');
    }
  }

  // Add-ons row
  const addonsRow = document.getElementById('modal-addons-row');
  if (selectedAddons.length > 0) {
    addonsRow?.classList.remove('hidden');
    document.getElementById('modal-addons-label').textContent = `Add-ons (${selectedAddons.map(a => a.label).join(', ')}):`;
    document.getElementById('modal-addons-total').textContent = addonsTotalUsd === 0 ? 'Free' : `+${formatCurrency(addonsTotalUsd)}`;
  } else {
    addonsRow?.classList.add('hidden');
  }

  // Grand total + secondary currency hint
  document.getElementById('modal-est-total').textContent = formatCurrency(grandTotalUsd);
  const altCurrency = currentCurrency === 'USD' ? 'LKR' : 'USD';
  document.getElementById('modal-secondary-total').textContent = `≈ ${formatCurrency(grandTotalUsd, altCurrency)}`;
}

// Build formatted WhatsApp Checkout URL
function buildWhatsAppCheckoutUrl(data, customer) {
  const {
    bike,
    location,
    deliveryFeeUsd,
    pickupStr,
    returnStr,
    days,
    baseRentalUsd,
    weeklySavingsUsd,
    selectedAddons,
    grandTotalUsd
  } = data;

  const addonsText = selectedAddons.length > 0
    ? selectedAddons.map(a => `  • ${a.label}: ${a.costUsd === 0 ? 'Free' : formatCurrency(a.costUsd)}`).join('\n')
    : '  • None selected (Standard 2 Helmets + Phone Mount included)';

  const discountNote = weeklySavingsUsd > 0
    ? ` (Weekly discount saved ${formatCurrency(weeklySavingsUsd)})`
    : '';

  const deliveryText = deliveryFeeUsd === 0
    ? 'Free'
    : `+${formatCurrency(deliveryFeeUsd)}`;

  const altCurrency = currentCurrency === 'USD' ? 'LKR' : 'USD';

  const message = [
    `*Yucey Bike Rentals — Booking Request* 🏍️🌴`,
    `*Booking Ref:* ${activeBookingRef}`,
    ``,
    `*Vehicle:* ${bike.name} (${bike.categoryLabel})`,
    `*Pickup / Drop-off:* ${location}`,
    `*Dates:* ${pickupStr} to ${returnStr} (${days} ${days === 1 ? 'Day' : 'Days'})`,
    ``,
    `*Pricing Summary (${currentCurrency}):*`,
    `• Base Bike Rental: ${formatCurrency(baseRentalUsd)}${discountNote}`,
    `• Delivery Fee (${location}): ${deliveryText}`,
    `• Optional Add-ons:`,
    addonsText,
    `• *Grand Total:* ${formatCurrency(grandTotalUsd)} (≈ ${formatCurrency(grandTotalUsd, altCurrency)})`,
    ``,
    `*Rider Details:*`,
    `• Name: ${customer.name}`,
    `• Country: ${customer.country}`,
    `• WhatsApp/Phone: ${customer.phone}`,
    ``,
    `Please confirm availability and handover instructions!`
  ].join('\n');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Wire up Modal interactive listeners
function setupBookingModalEvents() {
  const modal = document.getElementById('booking-modal');
  const bikeSelect = document.getElementById('modal-bike-select');
  const pickupInput = document.getElementById('modal-pickup-date');
  const returnInput = document.getElementById('modal-return-date');
  const locationSelect = document.getElementById('modal-pickup-location');
  const form = document.getElementById('booking-checkout-form');

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBookingModal();
    });
  }

  if (bikeSelect) {
    bikeSelect.addEventListener('change', (e) => {
      setModalBike(e.target.value);
      recalculateBookingModal();
    });
  }

  if (pickupInput) {
    pickupInput.addEventListener('change', () => {
      const pDate = parseLocalDate(pickupInput.value);
      const rDate = parseLocalDate(returnInput?.value);
      if (pDate && returnInput) {
        returnInput.min = pickupInput.value;
        if (!rDate || rDate <= pDate) {
          const nextDay = new Date(pDate);
          nextDay.setDate(nextDay.getDate() + 1);
          returnInput.value = formatDateInput(nextDay);
        }
      }
      recalculateBookingModal();
    });
  }

  if (returnInput) {
    returnInput.addEventListener('change', recalculateBookingModal);
  }

  if (locationSelect) {
    locationSelect.addEventListener('change', () => {
      const heroLoc = document.getElementById('search-location');
      if (heroLoc) heroLoc.value = locationSelect.value;
      recalculateBookingModal();
    });
  }

  ADDONS_CONFIG.forEach(addon => {
    const cb = document.getElementById(addon.checkboxId);
    if (cb) {
      cb.addEventListener('change', recalculateBookingModal);
    }
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const data = calculateBookingBreakdown();
      const nameInput = document.getElementById('modal-customer-name');
      const countryInput = document.getElementById('modal-customer-country');
      const phoneInput = document.getElementById('modal-customer-phone');
      const formError = document.getElementById('modal-form-error');

      const customer = {
        name: nameInput?.value.trim() || '',
        country: countryInput?.value.trim() || '',
        phone: phoneInput?.value.trim() || ''
      };

      [nameInput, countryInput, phoneInput].forEach(el => el?.classList.remove('input-error'));
      formError?.classList.add('hidden');

      let hasError = false;
      if (!data.isValidDates) {
        hasError = true;
      }
      if (!customer.name) {
        nameInput?.classList.add('input-error');
        hasError = true;
      }
      if (!customer.country) {
        countryInput?.classList.add('input-error');
        hasError = true;
      }
      if (!customer.phone) {
        phoneInput?.classList.add('input-error');
        hasError = true;
      }

      if (hasError) {
        formError?.classList.remove('hidden');
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      const waUrl = buildWhatsAppCheckoutUrl(data, customer);
      const fallbackLink = document.getElementById('modal-whatsapp-fallback-link');
      const successBox = document.getElementById('modal-checkout-success');

      if (fallbackLink) fallbackLink.href = waUrl;
      successBox?.classList.remove('hidden');

      showToast(`Booking ${activeBookingRef} ready! Opening WhatsApp checkout...`);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
}

// Quick Search Bar Handling
function setupQuickSearch() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date(tomorrow);
  nextWeek.setDate(nextWeek.getDate() + 4);

  const pickupInput = document.getElementById('search-pickup-date');
  const dropoffInput = document.getElementById('search-dropoff-date');

  if (pickupInput && !pickupInput.value) {
    pickupInput.value = formatDateInput(tomorrow);
    pickupInput.min = formatDateInput(today);
  }

  if (dropoffInput && !dropoffInput.value) {
    dropoffInput.value = formatDateInput(nextWeek);
    dropoffInput.min = formatDateInput(tomorrow);
  }

  if (pickupInput && dropoffInput) {
    pickupInput.addEventListener('change', () => {
      const pDate = parseLocalDate(pickupInput.value);
      const dDate = parseLocalDate(dropoffInput.value);
      if (pDate) {
        dropoffInput.min = pickupInput.value;
        if (!dDate || dDate <= pDate) {
          const nextDay = new Date(pDate);
          nextDay.setDate(nextDay.getDate() + 1);
          dropoffInput.value = formatDateInput(nextDay);
        }
      }
    });
  }

  const searchForm = document.getElementById('quick-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fleetSection = document.getElementById('fleet');
      if (fleetSection) {
        fleetSection.scrollIntoView({ behavior: 'smooth' });
      }
      showToast(`Showing bikes ready for ${document.getElementById('search-location').value}!`);
    });
  }
}

// Sticky Navbar Scroll Behavior
function setupNavbarScroll() {
  const nav = document.getElementById('main-navbar');
  if (!nav) return;

  const updateNav = () => {
    if (window.scrollY > 40) {
      nav.classList.add('is-scrolled');
    } else {
      nav.classList.remove('is-scrolled');
    }
  };

  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });
}

// Toast notification helper
function showToast(message) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'fixed bottom-5 right-5 z-50 bg-[#0B3B3C] border border-[#F4B43A] text-[#FAF4EA] px-5 py-3 rounded-xl shadow-xl flex items-center space-x-3 transition-opacity duration-300 opacity-0 pointer-events-none';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <i data-lucide="check-circle-2" class="w-5 h-5 text-[#F4B43A] shrink-0"></i>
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

  drawer.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => toggle(false));
  });
}

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  renderFleet();
  setupQuickSearch();
  setupBookingModalEvents();
  setupMobileMenu();
  setupNavbarScroll();

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBookingModal();
  });
});
