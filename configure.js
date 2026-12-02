(function () {
  const GOALS = [
    { id: 'lean', title: 'Lean', description: 'High protein, low carb', details: 'More vegetables, less rice for fat loss' },
    { id: 'balance', title: 'Balance', description: 'Equal macro ratio', details: 'Balanced portions for maintenance' },
    { id: 'bulk', title: 'Bulk', description: 'High carb, high calories', details: 'Extra rice and portions for muscle gain' },
  ];
  const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  const DIET_OPTIONS = [
    { id: 'vegan', label: 'Vegan' },
    { id: 'vegetarian', label: 'Vegetarian' },
    { id: 'halal', label: 'Halal-friendly' },
    { id: 'nut-allergy', label: 'Nut Allergy' },
    { id: 'gluten-free', label: 'Gluten-free' },
  ];
  const STEP_TITLES = ['Select Your Goal', 'Choose Your Days', 'Diet & Allergies', 'Delivery Method', 'Checkout'];

  const state = {
    step: 1,
    selectedGoal: null,
    selectedDays: [],
    dietPreferences: [],
    customDietNotes: '',
    deliveryMethod: null,
    customerInfo: { name: '', whatsapp: '', email: '' },
    errors: {},
    submitting: false,
    lastOrderId: null,
  };

  const el = {
    stepLabel: document.getElementById('step-label'),
    progressBar: document.getElementById('progress-bar'),
    stepContent: document.getElementById('step-content'),
    navButtons: document.getElementById('nav-buttons'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
  };

  const checkIcon = '<svg class="w-4 h-4" fill="none" stroke="#fff" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>';
  const checkGreen = '<svg class="w-5 h-5 tdt-check-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>';

  function refreshTailwind() {
    if (typeof tailwind !== 'undefined' && tailwind.refresh) {
      tailwind.refresh();
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function validateStep() {
    const errors = {};
    if (state.step === 1 && !state.selectedGoal) errors.goal = 'Please select a goal';
    if (state.step === 2 && state.selectedDays.length < 1) errors.days = 'Please select at least 1 day';
    if (state.step === 5) {
      if (!state.customerInfo.name.trim()) errors.name = 'Name is required';
      if (!state.customerInfo.whatsapp.trim()) errors.whatsapp = 'WhatsApp number is required';
      if (!state.customerInfo.email.trim()) errors.email = 'Email is required';
    }
    state.errors = errors;
    return Object.keys(errors).length === 0;
  }

  function renderProgress() {
    el.progressBar.className = 'mb-8 flex gap-2';
    el.progressBar.innerHTML = [1, 2, 3, 4, 5]
      .map(
        (i) =>
          `<div class="tdt-progress-segment${i <= state.step ? ' is-active' : ''}"></div>`
      )
      .join('');
    if (state.step <= 5) {
      el.stepLabel.textContent = `Step ${state.step} of 5: ${STEP_TITLES[state.step - 1]}`;
    }
  }

  function renderStep1() {
    const err = state.errors.goal
      ? `<p class="mt-4 text-red-600 flex items-center gap-2">${state.errors.goal}</p>`
      : '';
    return `
      <h2 class="text-2xl font-bold text-earth-900 mb-6">What's your fitness goal?</h2>
      <div class="space-y-4">
        ${GOALS.map(
          (g) => `
          <button type="button" data-goal="${g.id}" class="goal-btn tdt-option-btn${
            state.selectedGoal === g.id ? ' is-selected' : ''
          }">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="text-xl font-semibold mb-1">${g.title}</h3>
                <p class="text-earth-600 mb-2">${g.description}</p>
                <p class="text-sm text-earth-500">${g.details}</p>
              </div>
              ${state.selectedGoal === g.id ? `<div class="tdt-check-badge">${checkIcon}</div>` : ''}
            </div>
          </button>`
        ).join('')}
      </div>${err}`;
  }

  function renderStep2() {
    const err = state.errors.days
      ? `<p class="mt-4 text-red-600">${state.errors.days}</p>`
      : '';
    return `
      <h2 class="text-2xl font-bold text-earth-900 mb-2">Select your delivery days</h2>
      <p class="text-earth-600 mb-6">Choose one or more delivery days per week</p>
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        ${DAYS.map(
          (d) => `
          <button type="button" data-day="${d}" class="day-btn tdt-day-btn${
            state.selectedDays.includes(d) ? ' is-selected' : ''
          }">
            ${d}
            ${state.selectedDays.includes(d) ? `<div class="mt-2 flex justify-center">${checkGreen}</div>` : ''}
          </button>`
        ).join('')}
      </div>${err}`;
  }

  function renderStep3() {
    return `
      <h2 class="text-2xl font-bold text-earth-900 mb-2">Diet preferences &amp; allergies</h2>
      <p class="text-earth-600 mb-6">Select any that apply (optional)</p>
      <div class="space-y-3 mb-6">
        ${DIET_OPTIONS.map(
          (o) => `
          <button type="button" data-diet="${o.id}" class="diet-btn tdt-option-btn flex items-center justify-between${
            state.dietPreferences.includes(o.id) ? ' is-selected' : ''
          }" style="padding:1rem">
            <span class="text-earth-900 font-medium">${o.label}</span>
            ${state.dietPreferences.includes(o.id) ? checkGreen : ''}
          </button>`
        ).join('')}
      </div>
      <label class="block text-earth-900 font-semibold mb-2">Custom dietary notes (optional)</label>
      <textarea id="custom-diet-notes" rows="3" placeholder="Any other dietary requirements or preferences..."
        class="w-full p-4 rounded-xl border-2 border-earth-200 focus:border-fresh-600 focus:outline-none resize-none">${escapeHtml(state.customDietNotes)}</textarea>`;
  }

  function renderStep4() {
    const card = (id, title, desc) => `
      <button type="button" data-delivery="${id}" class="delivery-btn tdt-option-btn${
        state.deliveryMethod === id ? ' is-selected' : ''
      }">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-xl font-semibold mb-1">${title}</h3>
            <p class="text-earth-600">${desc}</p>
          </div>
          ${state.deliveryMethod === id ? `<div class="tdt-check-badge">${checkIcon}</div>` : ''}
        </div>
      </button>`;
    return `
      <h2 class="text-2xl font-bold text-earth-900 mb-6">Choose your delivery method</h2>
      <div class="space-y-4">
        ${card('pickup', 'Free Pickup at Uluwatu Villa', 'Pick up your meals after your boxing class at our villa in Uluwatu')}
        ${card('gosend', 'GoSend Delivery', 'Get your meals delivered to your door via GoSend (delivery fee calculated per week)')}
      </div>`;
  }

  function renderStep5() {
    const plan = state;
    const dietLine =
      plan.dietPreferences.length > 0
        ? `<div class="flex justify-between"><span class="text-earth-600">Diet:</span><span class="text-earth-900 font-medium capitalize">${plan.dietPreferences.join(', ')}</span></div>`
        : '';
    const field = (key, label, type, placeholder) => {
      const err = state.errors[key];
      return `
        <div>
          <label class="block text-earth-900 font-semibold mb-2">${label} *</label>
          <input type="${type}" data-field="${key}" value="${escapeHtml(plan.customerInfo[key])}" placeholder="${placeholder}"
            class="tdt-input${err ? ' is-error' : ''}" />
          ${err ? `<p class="mt-1 text-red-600 text-sm">${err}</p>` : ''}
        </div>`;
    };
    return `
      <h2 class="text-2xl font-bold text-earth-900 mb-6">Complete your order</h2>
      <div class="bg-earth-50 rounded-xl p-6 mb-6">
        <h3 class="font-semibold text-earth-900 mb-4">Your Plan Summary</h3>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between"><span class="text-earth-600">Goal:</span><span class="font-medium capitalize">${plan.selectedGoal}</span></div>
          <div class="flex justify-between"><span class="text-earth-600">Days:</span><span class="font-medium capitalize">${plan.selectedDays.join(', ')}</span></div>
          ${dietLine}
          <div class="flex justify-between"><span class="text-earth-600">Delivery:</span><span class="font-medium">${plan.deliveryMethod === 'pickup' ? 'Free Pickup' : 'GoSend Delivery'}</span></div>
        </div>
      </div>
      <div class="space-y-4">
        ${field('name', 'Full Name', 'text', 'Your full name')}
        ${field('whatsapp', 'WhatsApp Number', 'tel', '+62 812 3456 7890')}
        ${field('email', 'Email Address', 'email', 'your@email.com')}
      </div>
      <div class="mt-6 p-4 bg-fresh-50 rounded-xl border border-fresh-200">
        <p class="text-fresh-800 text-sm"><strong>Note:</strong> Your order is pending. After submitting, use WhatsApp or the payment options on the confirmation screen to finalize your subscription.</p>
      </div>`;
  }

  function renderSuccess() {
    const cfg = window.TDT_CONFIG;
    const pay = cfg.PAYMENT;
    const waDigits = (cfg.BUSINESS_WHATSAPP || '').replace(/\D/g, '');
    const msg = encodeURIComponent(
      `Hi The Daily Table! I just submitted my meal plan order${state.lastOrderId ? ` (${state.lastOrderId})` : ''}. My name is ${state.customerInfo.name}. I'd like to complete payment.`
    );
    const waUrl = waDigits ? `https://wa.me/${waDigits}?text=${msg}` : '#';

    return `
      <div class="text-center py-4">
        <div class="w-20 h-20 bg-fresh-100 rounded-full flex items-center justify-center mx-auto mb-6 text-fresh-600">
          <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
        </div>
        <h2 class="text-3xl font-bold text-earth-900 mb-4">Order Submitted!</h2>
        <p class="text-earth-700 mb-6 max-w-md mx-auto">
          Thank you for choosing The Daily Table Bali! Contact us on WhatsApp within 24 hours to confirm your plan and payment.
        </p>

        <a href="${waUrl}" target="_blank" rel="noopener noreferrer"
          class="tdt-whatsapp-btn mb-8">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          Message us on WhatsApp
        </a>

        <div class="text-left max-w-md mx-auto bg-earth-50 rounded-xl p-6 mb-8 border border-earth-200">
          <h3 class="font-bold text-earth-900 mb-4 text-center">Payment Options</h3>
          <ul class="space-y-3 text-sm">
            <li class="flex justify-between gap-4"><span class="text-earth-600 font-medium">Wise</span><span class="text-earth-900 text-right">${escapeHtml(pay.wise)}</span></li>
            <li class="flex justify-between gap-4"><span class="text-earth-600 font-medium">Revolut</span><span class="text-earth-900 text-right">${escapeHtml(pay.revolut)}</span></li>
            <li class="flex justify-between gap-4"><span class="text-earth-600 font-medium">GoPay</span><span class="text-earth-900 text-right">${escapeHtml(pay.gopay)}</span></li>
            <li class="flex justify-between gap-4"><span class="text-earth-600 font-medium">Cash</span><span class="text-earth-900 text-right">${escapeHtml(pay.cash)}</span></li>
          </ul>
          <p class="text-earth-500 text-xs mt-4 text-center">Include your name and order reference in the payment note.</p>
        </div>

        <button type="button" id="btn-reset" class="tdt-btn tdt-btn-primary">
          Build Another Plan
        </button>
      </div>`;
  }

  function bindStepEvents() {
    el.stepContent.querySelectorAll('.goal-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedGoal = btn.dataset.goal;
        render();
      });
    });
    el.stepContent.querySelectorAll('.day-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = btn.dataset.day;
        state.selectedDays = state.selectedDays.includes(day)
          ? state.selectedDays.filter((d) => d !== day)
          : [...state.selectedDays, day];
        render();
      });
    });
    el.stepContent.querySelectorAll('.diet-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.diet;
        state.dietPreferences = state.dietPreferences.includes(id)
          ? state.dietPreferences.filter((p) => p !== id)
          : [...state.dietPreferences, id];
        render();
      });
    });
    const notes = el.stepContent.querySelector('#custom-diet-notes');
    if (notes) {
      notes.addEventListener('input', (e) => {
        state.customDietNotes = e.target.value;
      });
    }
    el.stepContent.querySelectorAll('.delivery-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.deliveryMethod = btn.dataset.delivery;
        render();
      });
    });
    el.stepContent.querySelectorAll('[data-field]').forEach((input) => {
      input.addEventListener('input', (e) => {
        state.customerInfo[e.target.dataset.field] = e.target.value;
      });
    });
    const resetBtn = el.stepContent.querySelector('#btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetForm);
    }
  }

  function renderNav() {
    if (state.step >= 6) {
      el.navButtons.classList.add('hidden');
      return;
    }
    el.navButtons.classList.remove('hidden');
    el.btnPrev.disabled = state.step === 1;
    if (state.step < 5) {
      el.btnNext.innerHTML =
        'Next <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>';
      el.btnNext.disabled = false;
    } else {
      el.btnNext.innerHTML = state.submitting
        ? '<span class="tdt-spinner inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span> Submitting...'
        : 'Submit Order <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>';
      el.btnNext.disabled = state.submitting;
    }
  }

  function render() {
    renderProgress();
    if (state.step === 6) {
      el.stepContent.innerHTML = renderSuccess();
      bindStepEvents();
      renderNav();
      refreshTailwind();
      return;
    }
    const renderers = [renderStep1, renderStep2, renderStep3, renderStep4, renderStep5];
    el.stepContent.innerHTML = renderers[state.step - 1]();
    bindStepEvents();
    renderNav();
    refreshTailwind();
  }

  async function submitOrder() {
    if (!validateStep() || !state.selectedGoal || !state.deliveryMethod) return;
    state.submitting = true;
    render();
    try {
      state.lastOrderId = await window.TDT_SUPABASE.insertOrder({
        customerName: state.customerInfo.name.trim(),
        whatsappNumber: state.customerInfo.whatsapp.trim(),
        email: state.customerInfo.email.trim(),
        goal: state.selectedGoal,
        days: state.selectedDays,
        dietPreferences: state.dietPreferences,
        customDietNotes: state.customDietNotes.trim(),
        deliveryMethod: state.deliveryMethod,
      });
      state.step = 6;
    } catch (err) {
      console.error(err);
      alert('There was an error submitting your order. Please try again or contact us on WhatsApp.');
    } finally {
      state.submitting = false;
      render();
    }
  }

  function resetForm() {
    state.step = 1;
    state.selectedGoal = null;
    state.selectedDays = [];
    state.dietPreferences = [];
    state.customDietNotes = '';
    state.deliveryMethod = null;
    state.customerInfo = { name: '', whatsapp: '', email: '' };
    state.errors = {};
    state.lastOrderId = null;
    render();
  }

  el.btnPrev.addEventListener('click', () => {
    if (state.step > 1) {
      state.step--;
      render();
    }
  });

  el.btnNext.addEventListener('click', () => {
    if (!validateStep()) {
      render();
      return;
    }
    if (state.step < 5) {
      state.step++;
      render();
    } else if (state.step === 5) {
      submitOrder();
    }
  });

  render();
})();
