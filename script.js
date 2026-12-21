// Utility: Get current year
const getCurrentYear = () => new Date().getFullYear();

document.addEventListener('DOMContentLoaded', () => {
  // Footer Year
  const yearElement = document.getElementById('current-year');
  if (yearElement) yearElement.textContent = getCurrentYear();

  // Mobile Menu
  const mobileMenuButton = document.getElementById('mobile-menu-button');
  const closeMobileMenuButton = document.getElementById('close-mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');

  // Remember existing inert states so closing the menu never enables unrelated UI.
  let backgroundStates = null;
  // Explicit open/close avoids reopening when a menu link bubbles after smooth scrolling.
  const setMobileMenu = (open, restoreFocus = false) => {
    if (!mobileMenu || !mobileMenuButton) return;
    if (open && !backgroundStates) {
      backgroundStates = [...document.body.children]
        .filter(element => element !== mobileMenu && element.tagName !== 'SCRIPT')
        .map(element => [element, element.hasAttribute('inert')]);
    }
    mobileMenu.classList.toggle('hidden', !open);
    mobileMenu.classList.toggle('-translate-y-full', !open);
    document.body.classList.toggle('overflow-hidden', open);
    mobileMenuButton.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
    if (open) {
      closeMobileMenuButton?.focus();
      backgroundStates.forEach(([element]) => element.setAttribute('inert', ''));
    } else {
      backgroundStates?.forEach(([element, wasInert]) => { if (!wasInert) element.removeAttribute('inert'); });
      backgroundStates = null;
      if (restoreFocus) mobileMenuButton.focus();
    }
  };

  if (mobileMenuButton && closeMobileMenuButton && mobileMenu) {
    // Only hide native navigation after the enhanced menu is ready.
    const fallback = document.getElementById('mobile-nav-fallback');
    if (fallback) fallback.hidden = true;
    mobileMenuButton.hidden = false;
    mobileMenuButton.addEventListener('click', () => setMobileMenu(true));
    closeMobileMenuButton.addEventListener('click', () => setMobileMenu(false, true));
    mobileMenu.addEventListener('click', (event) => {
      if (event.target.closest('a') || event.target === mobileMenu) setMobileMenu(false);
    });
    const desktop = window.matchMedia('(min-width: 1200px)');
    desktop.addEventListener?.('change', event => {
      if (event.matches && !mobileMenu.classList.contains('hidden')) {
        setMobileMenu(false);
        // The mobile trigger disappears at this breakpoint; focus visible navigation.
        document.querySelector('.site-header-nav a')?.focus();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (mobileMenu.classList.contains('hidden')) return;
      if (e.key === 'Escape') setMobileMenu(false, true);
      if (e.key === 'Tab') {
        // Keep keyboard navigation inside the full-screen menu until it closes.
        const focusable = [...mobileMenu.querySelectorAll('a[href], button:not([disabled])')];
        const first = focusable[0], last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // Let native fragment navigation preserve history and keyboard focus behavior.
  // CSS supplies the sticky-header offset and respects reduced motion.

  // Form Validation & Submission
  const contactForm = document.getElementById('contact-form');
  const formMessage = document.getElementById('form-message');

  const validateField = (field, errorElement) => {
    let isValid = true;
    const value = field.value.trim();
    errorElement.textContent = '';
    errorElement.classList.add('hidden');

    if (field.hasAttribute('required') && !value) {
      errorElement.textContent = `${field.name} is required.`;
      isValid = false;
    } else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errorElement.textContent = 'Please enter a valid email.';
      isValid = false;
    } else if (field.minLength && value.length < field.minLength) {
      errorElement.textContent = `${field.name} must be at least ${field.minLength} characters.`;
      isValid = false;
    }
    field.setAttribute('aria-invalid', String(!isValid));
    if (!isValid) errorElement.classList.remove('hidden');
    return isValid;
  };

  if (contactForm && formMessage) {
    // Keep native required-field validation when JavaScript is unavailable.
    contactForm.noValidate = true;
    let submitting = false;
    let editRevision = 0;
    ['input', 'textarea'].forEach(type => {
      contactForm.querySelectorAll(type).forEach(field => {
        field.addEventListener('blur', () => {
          const errorElement = document.getElementById(`${field.id}-error`);
          if (errorElement) validateField(field, errorElement);
        });
        // Update a previously invalid field while editing, without showing errors prematurely.
        field.addEventListener('input', () => {
          editRevision++;
          const errorElement = document.getElementById(`${field.id}-error`);
          if (errorElement && field.getAttribute('aria-invalid') === 'true') validateField(field, errorElement);
          formMessage.classList.add('hidden');
        });
      });
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitting) return;
      formMessage.classList.add('hidden');
      let isFormValid = true;
      contactForm.querySelectorAll('[required]').forEach(field => {
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement && !validateField(field, errorElement)) isFormValid = false;
      });
      if (!isFormValid) {
        contactForm.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      submitting = true;
      const submitButton = contactForm.querySelector('button[type="submit"]');
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Sending...';
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const formData = new FormData(contactForm);
        // Keep a snapshot: a successful response must not erase a newer draft.
        const submittedRevision = editRevision;
        const submittedValues = [...contactForm.querySelectorAll('input, textarea')].map(field => field.value);
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          signal: controller.signal,
          headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error('Submission failed');
        const currentValues = [...contactForm.querySelectorAll('input, textarea')].map(field => field.value);
        const hasNewDraft = editRevision !== submittedRevision || currentValues.some((value, index) => value !== submittedValues[index]);
        formMessage.textContent = hasNewDraft
          ? 'Your previous message was submitted. Your new edits have been kept; submit again to send them.'
          : 'Your message was submitted. Thank you.';
        formMessage.classList.remove('hidden', 'text-red-600');
        formMessage.classList.add('text-green-600');
        if (!hasNewDraft) {
          contactForm.reset();
          // A successful reset must also clear accessibility state left by earlier validation.
          contactForm.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
          contactForm.querySelectorAll('[id$="-error"]').forEach(error => { error.textContent = ''; error.classList.add('hidden'); });
        }
      } catch (error) {
        formMessage.textContent = error.name === 'AbortError'
          ? 'The request timed out. Your message may have been sent; please check before trying again.'
          : 'The request could not be confirmed. Your message may have been sent; check before trying again or use the direct contact details below.';
        formMessage.classList.remove('hidden', 'text-green-600');
        formMessage.classList.add('text-red-600');
      } finally {
        clearTimeout(timeout);
        submitting = false;
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = 'Send Message <i class="fas fa-paper-plane ml-2"></i>';
        }
        // Keep feedback visible until the next submission, including for screen readers.
      }
    });
  }

  // Preview Modal
  const previewModal = document.getElementById('preview-modal');
  const closePreviewButton = document.getElementById('close-modal-button');
  const previewIframe = document.getElementById('preview-iframe');
  if (closePreviewButton && previewModal) {
    closePreviewButton.addEventListener('click', () => {
      previewModal.classList.add('hidden');
      previewModal.setAttribute('aria-hidden', 'true');
      if (previewIframe) previewIframe.src = '';
    });
  }
});