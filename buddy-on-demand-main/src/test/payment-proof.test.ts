import { describe, expect, it } from 'vitest';
import {
  comparePaymentProofText,
  detectPaymentProofContentType,
  extractPaymentDateTime,
  getTicketEligibility,
  MAX_PAYMENT_PROOF_BYTES,
} from '../../server/src/services/paymentProof.js';

describe('payment screenshot proof', () => {
  it('accepts only recognized JPEG, PNG, and WebP image signatures', () => {
    expect(detectPaymentProofContentType(Buffer.from([0xff, 0xd8, 0xff, 0x00]))).toBe('image/jpeg');
    expect(detectPaymentProofContentType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('image/png');
    expect(detectPaymentProofContentType(Buffer.from('RIFF0000WEBP'))).toBe('image/webp');
    expect(detectPaymentProofContentType(Buffer.from('not an image'))).toBeUndefined();
    expect(MAX_PAYMENT_PROOF_BYTES).toBe(5 * 1024 * 1024);
  });

  it('matches the entered UTR and expected amount from payment proof text', () => {
    expect(comparePaymentProofText(
      'Payment reference: 123456789012 Amount: ₹450.00',
      '123456789012',
      450,
    )).toEqual({
      status: 'match',
      extractedUtrs: ['123456789012'],
      extractedAmounts: [450],
      paymentDateTime: null,
    });
  });

  it('extracts payment date and time from common receipt formats', () => {
    expect(extractPaymentDateTime('Paid on 26 Nov 2026, 11:06 AM')).toBe('26 Nov 2026, 11:06 AM');
    expect(extractPaymentDateTime('Transaction date: Nov 26, 2026 at 11:06 PM')).toBe('Nov 26, 2026 at 11:06 PM');
    expect(extractPaymentDateTime('Date 26/11/2026 23:06')).toBe('26/11/2026 23:06');
    expect(extractPaymentDateTime('No payment timestamp found')).toBeNull();
  });

  it('recognizes a standalone OCR amount line such as the one in a UPI receipt', () => {
    expect(comparePaymentProofText(
      'UPI transaction ID 123456789012\n150\nCompleted',
      '123456789012',
      150,
    )).toMatchObject({
      status: 'match',
      extractedAmounts: [150],
    });
  });

  it('flags UTR or amount mismatches and leaves missing data unreadable', () => {
    expect(comparePaymentProofText(
      'Payment reference: 123456789013 Amount paid Rs. 450',
      '123456789012',
      450,
    ).status).toBe('mismatch');
    expect(comparePaymentProofText(
      'Payment reference: 123456789012 Paid INR 300.00',
      '123456789012',
      450,
    ).status).toBe('mismatch');
    expect(comparePaymentProofText('No reference or amount found', '123456789012', 450)).toEqual({
      status: 'unreadable',
      extractedUtrs: [],
      extractedAmounts: [],
      paymentDateTime: null,
    });
    expect(comparePaymentProofText(
      'Reference 123456789012',
      '123456789012',
      450,
    ).status).toBe('unreadable');
    expect(comparePaymentProofText(
      'Reference 123456789012 Amount INR 1,500.00',
      '123456789012',
      1500,
    ).extractedAmounts).toEqual([1500]);
  });

  it('blocks ticket eligibility and explains which payment checks failed', () => {
    const wrongAmount = comparePaymentProofText(
      'Payment reference: 123456789012 Amount: ₹150',
      '123456789012',
      450,
    );
    expect(getTicketEligibility(wrongAmount, '123456789012', 450)).toEqual({
      eligible: false,
      reasons: ['The detected payment amount does not match the required ₹450.'],
    });

    const unreadableProof = comparePaymentProofText('No reference or amount found', '123456789012', 450);
    expect(getTicketEligibility(unreadableProof, '123456789012', 450)).toEqual({
      eligible: false,
      reasons: [
        'We could not read a 12-digit UTR from the payment screenshot.',
        'We could not read the payment amount from the screenshot.',
      ],
    });
  });
});
