document.addEventListener("DOMContentLoaded", () => {
  let selectedLocation = null;
  let startDate = null;
  let endDate = null;
  let adults = 0,
    children = 0;
  let hasInteractedWithGuests = false;
  let hasInteractedWithPrice = false;

  const searchBtn = document.querySelector(".hero__search-button");
  if (!searchBtn) return;

  let searchModalEl = null;
  let lastFocusedEl = null;

  function buildSearchModal() {
    const overlay = document.createElement("div");
    overlay.className = "search-modal-overlay";
    overlay.id = "searchModalOverlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
            <div class="search-modal" role="alertdialog" aria-modal="true"
                 aria-labelledby="searchModalTitle" aria-describedby="searchModalText">
                <button type="button" class="search-modal__close" aria-label="Close dialog">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div class="search-modal__icon" aria-hidden="true">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                </div>
                
                <h2 class="search-modal__title" id="searchModalTitle">Almost there</h2>
                <p class="search-modal__text" id="searchModalText">Please select the following before searching:</p>
                <ul class="search-modal__list" id="searchModalList"></ul>
                <button type="button" class="search-modal__btn" id="searchModalOk">Got it</button>
            </div>
        `;
    document.body.appendChild(overlay);

    overlay
      .querySelector(".search-modal__close")
      .addEventListener("click", hideSearchModal);
    overlay
      .querySelector("#searchModalOk")
      .addEventListener("click", hideSearchModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) hideSearchModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("is-active"))
        hideSearchModal();
    });

    return overlay;
  }

  function triggerShake(el) {
    if (!el) return;
    el.classList.remove("is-shaking");
    void el.offsetWidth;
    el.classList.add("is-shaking");
    clearTimeout(el._shakeTimer);
    el._shakeTimer = setTimeout(() => el.classList.remove("is-shaking"), 550);
  }

  function showSearchModal(missing) {
    if (!searchModalEl) searchModalEl = buildSearchModal();
    lastFocusedEl = document.activeElement;

    const list = searchModalEl.querySelector("#searchModalList");
    list.innerHTML = missing.map((m) => `<li>${m}</li>`).join("");

    searchModalEl.classList.add("is-active");
    searchModalEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    requestAnimationFrame(() => {
      const ok = searchModalEl.querySelector("#searchModalOk");
      if (ok) ok.focus();
    });
  }

  function hideSearchModal() {
    if (!searchModalEl) return;
    searchModalEl.classList.remove("is-active");
    searchModalEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  const REGIONS =
    typeof REGION_VALUES !== "undefined"
      ? REGION_VALUES
      : ["Seaside", "Countryside", "Village", "Town", "Mountains"];

  function toggleDropdown(field) {
    if (field.classList.contains("is-open")) field.classList.remove("is-open");
    else {
      closeAllDropdowns();
      field.classList.add("is-open");
    }
  }
  function closeAllDropdowns() {
    document
      .querySelectorAll(".hero__field")
      .forEach((f) => f.classList.remove("is-open"));
  }

  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  const locationField = document.querySelector(".hero__field--location");
  const locationLabel = locationField.querySelector(".hero__field-label");
  const locationOptions = locationField.querySelectorAll(
    ".hero__dropdown-item",
  );

  locationField.addEventListener("click", (e) => {
    if (e.target.closest(".hero__dropdown-menu")) return;
    toggleDropdown(locationField);
  });
  locationOptions.forEach((option) => {
    option.addEventListener("click", (e) => {
      e.stopPropagation();
      selectedLocation = option.getAttribute("data-value");
      locationLabel.textContent = option.textContent;
      locationLabel.classList.add("is-selected");
      locationField.classList.remove("is-open");
    });
  });

  const datesField = document.querySelector(".hero__field--dates");
  const datesLabel = datesField.querySelector(".hero__field-label");
  const calendarDays = document.getElementById("calendarDays");
  const calendarTitle = document.getElementById("calendarTitle");
  const prevBtn = document.getElementById("prevMonth");
  const nextBtn = document.getElementById("nextMonth");

  let currentDate = new Date();
  let currentMonth = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  function renderCalendar() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    calendarTitle.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    calendarDays.innerHTML = "";

    const isCurrentMonth =
      currentYear === today.getFullYear() && currentMonth === today.getMonth();
    const isPastMonth =
      currentYear < today.getFullYear() ||
      (currentYear === today.getFullYear() && currentMonth < today.getMonth());
    prevBtn.disabled = isCurrentMonth || isPastMonth;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "hero__calendar-day is-empty";
      calendarDays.appendChild(emptyDiv);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const dayDiv = document.createElement("div");
      dayDiv.className = "hero__calendar-day";
      dayDiv.textContent = i;
      const thisDate = new Date(currentYear, currentMonth, i);

      if (thisDate < today) {
        dayDiv.classList.add("is-past");
      } else {
        if (startDate && endDate) {
          if (thisDate >= startDate && thisDate <= endDate) {
            dayDiv.classList.add("is-in-range");
            if (thisDate.getTime() === startDate.getTime())
              dayDiv.classList.add("is-selected", "range-start");
            if (thisDate.getTime() === endDate.getTime())
              dayDiv.classList.add("is-selected", "range-end");
          }
        } else if (startDate && thisDate.getTime() === startDate.getTime()) {
          dayDiv.classList.add("is-selected");
        }
        dayDiv.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!startDate || (startDate && endDate)) {
            startDate = thisDate;
            endDate = null;
          } else if (startDate && !endDate) {
            if (thisDate < startDate) {
              endDate = startDate;
              startDate = thisDate;
            } else endDate = thisDate;
          }
          updateDateLabel();
          renderCalendar();
        });
      }
      calendarDays.appendChild(dayDiv);
    }
  }

  function updateDateLabel() {
    if (startDate) {
      const startStr = startDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      if (endDate) {
        const endStr = endDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        datesLabel.textContent = `${startStr} - ${endStr}`;
      } else datesLabel.textContent = startStr;
      datesLabel.classList.add("is-selected");
    }
  }

  prevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar();
  });

  nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });

  datesField.addEventListener("click", (e) => {
    if (e.target.closest(".hero__calendar")) return;
    toggleDropdown(datesField);
  });

  renderCalendar();

  const guestsField = document.querySelector(".hero__field--guests");
  const guestsLabel = guestsField.querySelector(".hero__field-label");
  const maxGuests = 12;

  const countAdultsEl = document.getElementById("count-adults");
  const countChildrenEl = document.getElementById("count-children");
  const btnAdultsMinus = document.getElementById("btn-adults-minus");
  const btnAdultsPlus = document.getElementById("btn-adults-plus");
  const btnChildrenMinus = document.getElementById("btn-children-minus");
  const btnChildrenPlus = document.getElementById("btn-children-plus");

  function updateGuestUI() {
    countAdultsEl.textContent = adults;
    countChildrenEl.textContent = children;
    btnAdultsMinus.disabled = adults <= 0;
    btnChildrenMinus.disabled = children <= 0;
    const total = adults + children;
    btnAdultsPlus.disabled = total >= maxGuests;
    btnChildrenPlus.disabled = total >= maxGuests;

    if (hasInteractedWithGuests) {
      let labelText = "";
      if (adults === 0 && children === 0) labelText = "0 Guests";
      else if (children === 0)
        labelText = adults === 1 ? "1 Guest" : `${adults} Guests`;
      else
        labelText = `${adults} Adult${adults > 1 ? "s" : ""}, ${children} Child${children > 1 ? "ren" : ""}`;
      guestsLabel.textContent = labelText;
      guestsLabel.classList.add("is-selected");
    } else {
      guestsLabel.textContent = "Guests";
      guestsLabel.classList.remove("is-selected");
    }
  }

  btnAdultsPlus.addEventListener("click", (e) => {
    e.stopPropagation();
    if (adults + children < maxGuests) {
      adults++;
      hasInteractedWithGuests = true;
      updateGuestUI();
    }
  });

  btnAdultsMinus.addEventListener("click", (e) => {
    e.stopPropagation();
    if (adults > 0) {
      adults--;
      hasInteractedWithGuests = true;
      updateGuestUI();
    }
  });

  btnChildrenPlus.addEventListener("click", (e) => {
    e.stopPropagation();
    if (adults + children < maxGuests) {
      children++;
      hasInteractedWithGuests = true;
      updateGuestUI();
    }
  });

  btnChildrenMinus.addEventListener("click", (e) => {
    e.stopPropagation();
    if (children > 0) {
      children--;
      hasInteractedWithGuests = true;
      updateGuestUI();
    }
  });

  guestsField.addEventListener("click", (e) => {
    if (e.target.closest(".hero__counter")) return;
    toggleDropdown(guestsField);
  });

  updateGuestUI();

  const priceField = document.querySelector(".hero__field--price");
  const priceLabel = priceField.querySelector(".hero__field-label");
  const priceMinInput = document.getElementById("price-min");
  const priceMaxInput = document.getElementById("price-max");
  const priceMinText = document.getElementById("price-min-text");
  const priceMaxText = document.getElementById("price-max-text");
  const sliderTrack = document.getElementById("slider-track");

  function updatePriceUI() {
    let minVal = parseInt(priceMinInput.value);
    let maxVal = parseInt(priceMaxInput.value);

    if (minVal > maxVal - 10) {
      minVal = maxVal - 10;
      priceMinInput.value = minVal;
    }
    if (maxVal < minVal + 10) {
      maxVal = minVal + 10;
      priceMaxInput.value = maxVal;
    }
    priceMinText.textContent = `€${minVal}`;
    priceMaxText.textContent = `€${maxVal}`;

    if (hasInteractedWithPrice) {
      priceLabel.textContent = `€${minVal} - €${maxVal}`;
      priceLabel.classList.add("is-selected");
    } else {
      priceLabel.textContent = "Price";
      priceLabel.classList.remove("is-selected");
    }
    const minPercent = ((minVal - 110) / (350 - 110)) * 100;
    const maxPercent = ((maxVal - 110) / (350 - 110)) * 100;
    sliderTrack.style.setProperty("--fill-left", `${minPercent}%`);
    sliderTrack.style.setProperty(
      "--fill-width",
      `${maxPercent - minPercent}%`,
    );
  }

  priceMinInput.addEventListener("input", () => {
    if (parseInt(priceMinInput.value) > parseInt(priceMaxInput.value) - 10)
      priceMinInput.value = parseInt(priceMaxInput.value) - 10;
    hasInteractedWithPrice = true;
    updatePriceUI();
  });

  priceMaxInput.addEventListener("input", () => {
    if (parseInt(priceMaxInput.value) < parseInt(priceMinInput.value) + 10)
      priceMaxInput.value = parseInt(priceMinInput.value) + 10;
    hasInteractedWithPrice = true;
    updatePriceUI();
  });

  priceField.addEventListener("click", (e) => {
    if (e.target.closest(".hero__price-dropdown")) return;
    toggleDropdown(priceField);
  });
  updatePriceUI();

  const addFiltersBtn = document.querySelector(".hero__add-filters");
  const filtersPopup = document.querySelector(".hero__filters-popup");
  const closeFiltersBtn = document.getElementById("closeFilters");
  const clearFiltersBtn = document.getElementById("clearFilters");
  const showVillasBtn = document.getElementById("showVillas");
  const filterCheckboxes = document.querySelectorAll(
    '.hero__filters-label input[type="checkbox"]',
  );

  addFiltersBtn.addEventListener("click", (e) => {
    e.preventDefault();
    closeAllDropdowns();
    filtersPopup.classList.toggle("is-open");
  });
  closeFiltersBtn.addEventListener("click", (e) => {
    e.preventDefault();
    filtersPopup.classList.remove("is-open");
  });
  clearFiltersBtn.addEventListener("click", (e) => {
    e.preventDefault();
    filterCheckboxes.forEach((cb) => (cb.checked = false));
  });
  filtersPopup.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", (e) => {
    if (!filtersPopup.contains(e.target) && !addFiltersBtn.contains(e.target))
      filtersPopup.classList.remove("is-open");
  });

  const initParams = new URLSearchParams(window.location.search);

  const locParam = initParams.get("location");
  if (locParam) {
    selectedLocation = locParam;
    const match = Array.from(locationOptions).find(
      (o) => o.getAttribute("data-value") === locParam,
    );
    if (match) {
      locationLabel.textContent = match.textContent;
      locationLabel.classList.add("is-selected");
    }
  }

  const checkin = initParams.get("checkin");
  const checkout = initParams.get("checkout");
  if (checkin) {
    startDate = new Date(checkin + "T00:00:00");
    if (checkout) endDate = new Date(checkout + "T00:00:00");
    updateDateLabel();
    renderCalendar();
  }

  const inAdults = Number(initParams.get("adults")) || 0;
  const inChildren = Number(initParams.get("children")) || 0;
  if (inAdults || inChildren) {
    adults = inAdults;
    children = inChildren;
    hasInteractedWithGuests = true;
    updateGuestUI();
  }

  if (initParams.has("priceMin") || initParams.has("priceMax")) {
    if (initParams.has("priceMin"))
      priceMinInput.value = initParams.get("priceMin");
    if (initParams.has("priceMax"))
      priceMaxInput.value = initParams.get("priceMax");
    hasInteractedWithPrice = true;
    updatePriceUI();
  }

  const inAmenities = (initParams.get("amenities") || "")
    .split(",")
    .filter(Boolean);
  const inRegions = (initParams.get("regions") || "")
    .split(",")
    .filter(Boolean);
  filterCheckboxes.forEach((cb) => {
    if (inAmenities.includes(cb.value) || inRegions.includes(cb.value))
      cb.checked = true;
  });

  function readCurrentState() {
    const state = {
      location: selectedLocation || "",
      checkin: startDate ? toISODate(startDate) : "",
      checkout: endDate ? toISODate(endDate) : "",
      adults,
      children,
      priceMin: hasInteractedWithPrice ? parseInt(priceMinInput.value) : null,
      priceMax: hasInteractedWithPrice ? parseInt(priceMaxInput.value) : null,
      amenities: [],
      regions: [],
    };
    filterCheckboxes.forEach((cb) => {
      if (!cb.checked) return;
      (REGIONS.includes(cb.value) ? state.regions : state.amenities).push(
        cb.value,
      );
    });
    return state;
  }

  function buildQuery(state) {
    const p = new URLSearchParams();
    if (state.location) p.set("location", state.location);
    if (state.checkin) p.set("checkin", state.checkin);
    if (state.checkout) p.set("checkout", state.checkout);
    if (state.adults) p.set("adults", state.adults);
    if (state.children) p.set("children", state.children);
    if (state.priceMin != null) p.set("priceMin", state.priceMin);
    if (state.priceMax != null) p.set("priceMax", state.priceMax);
    if (state.amenities.length) p.set("amenities", state.amenities.join(","));
    if (state.regions.length) p.set("regions", state.regions.join(","));
    return p.toString();
  }

  function goToResults(state) {
    const q = buildQuery(state);
    window.location.href = `/HTML/villaspage.html${q ? "?" + q : ""}`;
  }

  searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const missing = [];
    if (!selectedLocation) missing.push("Location");
    if (!startDate) missing.push("Dates");
    if (adults + children < 1) missing.push("At least 1 Guest");
    if (!hasInteractedWithPrice) missing.push("Price Range");
    if (missing.length) {
      triggerShake(searchBtn);
      showSearchModal(missing);
      return;
    }
    goToResults(readCurrentState());
  });

  showVillasBtn.addEventListener("click", (e) => {
    e.preventDefault();
    filtersPopup.classList.remove("is-open");
    goToResults(readCurrentState());
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".hero__field")) closeAllDropdowns();
  });
});

sessionStorage.setItem('previousPage', window.location.href);

const form = document.getElementById('letsconnectform');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', function() {
  
  submitBtn.classList.add('loading');
  
  submitBtn.disabled = true;
});