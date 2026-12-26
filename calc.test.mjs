import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSingleCallCost, calculateAiSaasEconomics, buildPricingMemo } from './calc.js';

test('computeSingleCallCost applies prompt cache discount accurately', () => {
  // 10k input tokens, 50% cached @ $0.30/1M, 50% uncached @ $3.00/1M, 1k output @ $15.00/1M
  // = 0.015 + 0.0015 + 0.015 = $0.0315
  const cost = computeSingleCallCost({
    inputTokens: 10000,
    outputTokens: 1000,
    cacheHitPct: 50,
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    outputPer1M: 15.0,
  });
  assert.ok(Math.abs(cost - 0.0315) < 1e-9);
});

test('calculateAiSaasEconomics flags negative-margin power users and computes fair-use cap', () => {
  const res = calculateAiSaasEconomics({
    priceMonthly: 20,
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    outputPer1M: 15.0,
    avgCallsPerUser: 200,
    avgInputTokens: 6000,
    avgOutputTokens: 1000,
    cacheHitPct: 50,
    powerUserMultiplier: 5,
    processorPct: 0.029,
    processorFixed: 0.3,
    fixedMonthlyCosts: 200,
    activePaidUsers: 100,
    monthlyChurnPct: 5,
    targetMarginPct: 75,
  });
  // avg call = 0.009 + 0.0009 + 0.015 = $0.0249 -> 200 calls = $4.98 LLM + $0.88 Stripe = $5.86 var -> $14.14 profit (70.7%)
  // power user (1000 calls) = $24.90 LLM + $0.88 Stripe = $25.78 -> -$5.78 underwater!
  assert.ok(res.avgGrossProfitPerUser > 14 && res.avgGrossProfitPerUser < 14.3);
  assert.equal(res.powerUserUnderwater, true);
  assert.ok(res.powerGrossProfitPerUser < 0);
  assert.ok(res.breakEvenCallsPerUser > 750 && res.breakEvenCallsPerUser < 780);
  assert.ok(res.recommendedMinPrice >= 24);
  assert.equal(res.breakEvenUsers, Math.ceil(200 / res.avgGrossProfitPerUser));
});

test('buildPricingMemo formats clean shareable Markdown summary', () => {
  const res = calculateAiSaasEconomics({ priceMonthly: 29, activePaidUsers: 50 });
  const memo = buildPricingMemo(res, 'Claude Sonnet 4', 'Stripe');
  assert.ok(memo.includes('AI SaaS Unit Economics Memo ($29/mo)'));
  assert.ok(memo.includes('https://wei1212wei.github.io/ai-saas-pricing-calc/'));
});
