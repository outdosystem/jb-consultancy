/**
 * JB Consultancy — Interactive UI & Form Binding
 * Wires enquiry form validation, query parameter service pre-selection,
 * and minor interactive controls without generating HTML layouts.
 */
(function () {
  'use strict';

  function initEnquiryForm() {
    var form = document.getElementById('enquiry-form');
    if (!form || !window.JBValidation) return;

    var feedbackPanel = document.getElementById('enquiry-feedback');
    var serviceSelect = document.getElementById('enquiry-service');

    // Pre-select service if passed via URL query string (?service=land-revenue, etc.)
    if (serviceSelect) {
      var preselected = window.JBValidation.resolveServiceFromQuery(window.location.search);
      if (preselected) {
        serviceSelect.value = preselected;
      }
    }

    var fieldIds = {
      fullName: 'enquiry-name',
      phone: 'enquiry-phone',
      email: 'enquiry-email',
      service: 'enquiry-service',
      propertyLocation: 'enquiry-location',
      message: 'enquiry-message'
    };

    function clearErrors() {
      Object.keys(fieldIds).forEach(function (key) {
        var input = document.getElementById(fieldIds[key]);
        var errorEl = document.getElementById(fieldIds[key] + '-error');
        if (input) {
          input.classList.remove('is-invalid');
          input.removeAttribute('aria-invalid');
        }
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-visible');
        }
      });
    }

    function showFieldErrors(errors) {
      var firstInvalid = null;
      Object.keys(errors).forEach(function (key) {
        var input = document.getElementById(fieldIds[key]);
        var errorEl = document.getElementById(fieldIds[key] + '-error');
        if (input) {
          input.classList.add('is-invalid');
          input.setAttribute('aria-invalid', 'true');
          if (!firstInvalid) firstInvalid = input;
        }
        if (errorEl) {
          errorEl.textContent = errors[key];
          errorEl.classList.add('is-visible');
        }
      });
      if (firstInvalid) {
        firstInvalid.focus();
      }
    }

    // Clear individual field error on input
    Object.keys(fieldIds).forEach(function (key) {
      var input = document.getElementById(fieldIds[key]);
      if (!input) return;
      var eventName = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(eventName, function () {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        var errorEl = document.getElementById(fieldIds[key] + '-error');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-visible');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearErrors();

      var payload = {
        fullName: (document.getElementById(fieldIds.fullName) || {}).value || '',
        phone: (document.getElementById(fieldIds.phone) || {}).value || '',
        email: (document.getElementById(fieldIds.email) || {}).value || '',
        service: (document.getElementById(fieldIds.service) || {}).value || '',
        propertyLocation: (document.getElementById(fieldIds.propertyLocation) || {}).value || '',
        message: (document.getElementById(fieldIds.message) || {}).value || ''
      };

      var result = window.JBValidation.validateEnquiryInput(payload);

      if (!result.isValid) {
        showFieldErrors(result.errors);
        if (feedbackPanel) {
          feedbackPanel.hidden = false;
          feedbackPanel.className = 'form-feedback-panel is-error';
          feedbackPanel.textContent = 'Please review the highlighted fields before submitting your enquiry.';
        }
        return;
      }

      // Honest local confirmation preview (no fake backend submission claim)
      if (feedbackPanel) {
        feedbackPanel.hidden = false;
        feedbackPanel.className = 'form-feedback-panel';
        feedbackPanel.textContent =
          'Enquiry validated for ' +
          result.sanitized.fullName +
          ' (' +
          result.sanitized.service +
          ' — ' +
          result.sanitized.propertyLocation +
          '). Note: Online form dispatch requires backend or email integration to be configured; please confirm direct office contact channels before live deployment.';
      }

      form.reset();
    });
  }

  function initFooterYear() {
    var yearEl = document.getElementById('copyright-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initAll() {
    initEnquiryForm();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
