import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const validationSource = fs.readFileSync(
  path.resolve(process.cwd(), 'js/validation.js'),
  'utf8'
);

const sandbox: { JBValidation?: any; URLSearchParams: typeof URLSearchParams } = {
  URLSearchParams
};
vm.runInNewContext(validationSource, sandbox);

const { validateEnquiryInput, resolveServiceFromQuery, ALLOWED_SERVICES } = sandbox.JBValidation;

test('validateEnquiryInput rejects empty payload with specific field errors', () => {
  const result = validateEnquiryInput({});
  assert.equal(result.isValid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.email);
  assert.ok(result.errors.service);
  assert.ok(result.errors.propertyLocation);
  assert.ok(result.errors.message);
});

test('validateEnquiryInput rejects invalid phone and email formats', () => {
  const result = validateEnquiryInput({
    fullName: 'Harpreet Singh',
    phone: '12345',
    email: 'invalid-email',
    service: 'Land & Revenue',
    propertyLocation: 'Bathinda, Punjab',
    message: 'Need assistance checking Jamabandi and Fard records.'
  });
  assert.equal(result.isValid, false);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.email);
  assert.equal(result.errors.fullName, undefined);
  assert.equal(result.errors.service, undefined);
});

test('validateEnquiryInput accepts valid enquiry and trims inputs', () => {
  const result = validateEnquiryInput({
    fullName: '  Rajinder Sharma  ',
    phone: '+91 98765-43210',
    email: 'rajinder@example.com',
    service: 'Property & Registry',
    propertyLocation: 'Model Town, Bathinda',
    message: 'Looking for sale deed support and NOC documentation checklist.'
  });
  assert.equal(result.isValid, true);
  assert.equal(Object.keys(result.errors).length, 0);
  assert.equal(result.sanitized.fullName, 'Rajinder Sharma');
  assert.equal(result.sanitized.service, 'Property & Registry');
});

test('resolveServiceFromQuery maps URL slugs to dropdown labels', () => {
  assert.equal(resolveServiceFromQuery('?service=land-revenue'), 'Land & Revenue');
  assert.equal(resolveServiceFromQuery('?service=property-registry'), 'Property & Registry');
  assert.equal(resolveServiceFromQuery('?service=clu-colony'), 'CLU & Colony');
  assert.equal(resolveServiceFromQuery('?service=rera'), 'RERA');
  assert.equal(resolveServiceFromQuery('?service=municipal'), 'Municipal Services');
  assert.equal(resolveServiceFromQuery('?service=unknown'), '');
  assert.equal(ALLOWED_SERVICES.length, 6);
});
