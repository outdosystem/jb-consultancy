/**
 * JB Consultancy — Pure Enquiry Validation & Service Mapping Logic
 * Decoupled from DOM so it can be unit tested directly via node:test.
 */
(function (globalScope) {
  'use strict';

  var ALLOWED_SERVICES = [
    'Land & Revenue',
    'Property & Registry',
    'CLU & Colony',
    'RERA',
    'Municipal Services',
    'Other Enquiry'
  ];

  var SERVICE_SLUG_MAP = {
    'land-revenue': 'Land & Revenue',
    'property-registry': 'Property & Registry',
    'clu-colony': 'CLU & Colony',
    'rera': 'RERA',
    'municipal': 'Municipal Services',
    'other': 'Other Enquiry'
  };

  function resolveServiceFromQuery(searchString) {
    if (!searchString || typeof searchString !== 'string') {
      return '';
    }
    var params = new URLSearchParams(searchString);
    var raw = (params.get('service') || '').trim().toLowerCase();
    if (!raw) return '';
    if (SERVICE_SLUG_MAP[raw]) {
      return SERVICE_SLUG_MAP[raw];
    }
    var matched = ALLOWED_SERVICES.find(function (label) {
      return label.toLowerCase() === raw;
    });
    return matched || '';
  }

  function validateEnquiryInput(input) {
    var data = input || {};
    var errors = {};

    var fullName = String(data.fullName || '').trim();
    var phone = String(data.phone || '').trim();
    var email = String(data.email || '').trim();
    var service = String(data.service || '').trim();
    var propertyLocation = String(data.propertyLocation || '').trim();
    var message = String(data.message || '').trim();

    if (fullName.length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    var phoneDigits = phone.replace(/[\s\-()+]/g, '');
    if (!/^\d{10,15}$/.test(phoneDigits)) {
      errors.phone = 'Please enter a valid 10 to 15 digit phone number.';
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (ALLOWED_SERVICES.indexOf(service) === -1) {
      errors.service = 'Please select the service you require.';
    }

    if (propertyLocation.length < 2) {
      errors.propertyLocation = 'Please enter the property city, tehsil, or locality.';
    }

    if (message.length < 10) {
      errors.message = 'Please share a brief summary of your requirement (at least 10 characters).';
    }

    var isValid = Object.keys(errors).length === 0;

    return {
      isValid: isValid,
      errors: errors,
      sanitized: {
        fullName: fullName,
        phone: phone,
        email: email,
        service: service,
        propertyLocation: propertyLocation,
        message: message
      }
    };
  }

  globalScope.JBValidation = {
    ALLOWED_SERVICES: ALLOWED_SERVICES,
    resolveServiceFromQuery: resolveServiceFromQuery,
    validateEnquiryInput: validateEnquiryInput
  };
})(typeof window !== 'undefined' ? window : globalThis);
