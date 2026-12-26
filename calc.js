// AI SaaS Pricing, LLM API COGS, Power-User Whale Protection & Break-Even Engine (MIT, 0 deps)

export const LLM_MODELS = [
  { id: 'claude-sonnet-4', name: 'Claude Sonnet 4 / 4.5', inputPer1M: 3.0, cachedInputPer1M: 0.3, outputPer1M: 15.0 },
  { id: 'claude-haiku-45', name: 'Claude Haiku 4.5', inputPer1M: 1.0, cachedInputPer1M: 0.1, outputPer1M: 5.0 },
  { id: 'gpt-4.1', name: 'GPT-4.1', inputPer1M: 2.0, cachedInputPer1M: 0.5, outputPer1M: 8.0 },
  { id: 'gpt-4.1-mini', name: 'GPT-4.1 mini', inputPer1M: 0.4, cachedInputPer1M: 0.1, outputPer1M: 1.6 },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', inputPer1M: 1.25, cachedInputPer1M: 0.31, outputPer1M: 10.0 },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', inputPer1M: 0.3, cachedInputPer1M: 0.075, outputPer1M: 2.5 },
  { id: 'deepseek-v3', name: 'DeepSeek V3', inputPer1M: 0.27, cachedInputPer1M: 0.07, outputPer1M: 1.1 },
  { id: 'custom', name: 'Custom Model Pricing', inputPer1M: 1.5, cachedInputPer1M: 0.3, outputPer1M: 6.0 },
];

export const PAYMENT_PROCESSORS = [
  { id: 'stripe', name: 'Stripe (2.9% + $0.30)', pct: 0.029, fixed: 0.3 },
  { id: 'paddle', name: 'Paddle / Lemon Squeezy MoR (5% + $0.50)', pct: 0.05, fixed: 0.5 },
  { id: 'polar', name: 'Polar MoR (4% + $0.40)', pct: 0.04, fixed: 0.4 },
  { id: 'gumroad', name: 'Gumroad Direct (10% + $0.50)', pct: 0.1, fixed: 0.5 },
  { id: 'none', name: 'Zero / Wire ($0)', pct: 0, fixed: 0 },
];

export const SAAS_PRESETS = [
  {
    id: 'coding-copilot',
    label: 'AI Coding Assistant ($20/mo)',
    priceMonthly: 20,
    modelId: 'claude-sonnet-4',
    avgCallsPerUser: 180,
    avgInputTokens: 6000,
    avgOutputTokens: 900,
    cacheHitPct: 60,
    powerUserMultiplier: 5,
    processorId: 'stripe',
    fixedMonthlyCosts: 150,
    activePaidUsers: 100,
    monthlyChurnPct: 5,
    targetMarginPct: 75,
  },
  {
    id: 'ai-writer',
    label: 'AI Content / Support Micro-SaaS ($29/mo)',
    priceMonthly: 29,
    modelId: 'gpt-4.1-mini',
    avgCallsPerUser: 300,
    avgInputTokens: 2500,
    avgOutputTokens: 800,
    cacheHitPct: 40,
    powerUserMultiplier: 6,
    processorId: 'paddle',
    fixedMonthlyCosts: 99,
    activePaidUsers: 80,
    monthlyChurnPct: 6,
    targetMarginPct: 80,
  },
  {
    id: 'pdf-rag',
    label: 'Document / PDF RAG Tool ($15/mo)',
    priceMonthly: 15,
    modelId: 'gemini-2.5-flash',
    avgCallsPerUser: 120,
    avgInputTokens: 12000,
    avgOutputTokens: 600,
    cacheHitPct: 50,
    powerUserMultiplier: 4,
    processorId: 'polar',
    fixedMonthlyCosts: 60,
    activePaidUsers: 150,
    monthlyChurnPct: 5,
    targetMarginPct: 75,
  },
  {
    id: 'agency-pro',
    label: 'B2B AI Workflow Seat ($49/mo)',
    priceMonthly: 49,
    modelId: 'gemini-2.5-pro',
    avgCallsPerUser: 250,
    avgInputTokens: 8000,
    avgOutputTokens: 1200,
    cacheHitPct: 55,
    powerUserMultiplier: 4,
    processorId: 'stripe',
    fixedMonthlyCosts: 350,
    activePaidUsers: 50,
    monthlyChurnPct: 3.5,
    targetMarginPct: 75,
  },
];

export function computeSingleCallCost({
  inputTokens = 0,
  outputTokens = 0,
  cacheHitPct = 0,
  inputPer1M = 0,
  cachedInputPer1M = 0,
  outputPer1M = 0,
}) {
  const inTok = Math.max(0, Number(inputTokens) || 0);
  const outTok = Math.max(0, Number(outputTokens) || 0);
  const hit = Math.min(1, Math.max(0, (Number(cacheHitPct) || 0) / 100));

  const uncachedCost = ((inTok * (1 - hit)) / 1_000_000) * Math.max(0, Number(inputPer1M) || 0);
  const cachedCost = ((inTok * hit) / 1_000_000) * Math.max(0, Number(cachedInputPer1M) || 0);
  const outputCost = (outTok / 1_000_000) * Math.max(0, Number(outputPer1M) || 0);
  return uncachedCost + cachedCost + outputCost;
}

export function calculateAiSaasEconomics({
  priceMonthly = 20,
  inputPer1M = 3.0,
  cachedInputPer1M = 0.3,
  outputPer1M = 15.0,
  avgCallsPerUser = 180,
  avgInputTokens = 6000,
  avgOutputTokens = 900,
  cacheHitPct = 60,
  powerUserMultiplier = 5,
  processorPct = 0.029,
  processorFixed = 0.3,
  fixedMonthlyCosts = 150,
  activePaidUsers = 100,
  monthlyChurnPct = 5,
  targetMarginPct = 75,
} = {}) {
  const price = Math.max(0, Number(priceMonthly) || 0);
  const calls = Math.max(0, Number(avgCallsPerUser) || 0);
  const mult = Math.max(1, Number(powerUserMultiplier) || 1);
  const feePct = Math.min(0.5, Math.max(0, Number(processorPct) || 0));
  const feeFixed = Math.max(0, Number(processorFixed) || 0);
  const fixedCosts = Math.max(0, Number(fixedMonthlyCosts) || 0);
  const users = Math.max(0, Math.floor(Number(activePaidUsers) || 0));
  const churn = Math.min(100, Math.max(0.1, Number(monthlyChurnPct) || 5));
  const targetMargin = Math.min(95, Math.max(10, Number(targetMarginPct) || 75)) / 100;

  const costPerCall = computeSingleCallCost({
    inputTokens: avgInputTokens,
    outputTokens: avgOutputTokens,
    cacheHitPct,
    inputPer1M,
    cachedInputPer1M,
    outputPer1M,
  });

  const paymentFeePerUser = price > 0 ? price * feePct + feeFixed : 0;
  const avgLlmCostPerUser = costPerCall * calls;
  const avgTotalVarCost = avgLlmCostPerUser + paymentFeePerUser;
  const avgGrossProfitPerUser = price - avgTotalVarCost;
  const avgGrossMarginPct = price > 0 ? (avgGrossProfitPerUser / price) * 100 : 0;

  // Power user (whale) economics
  const powerUserCalls = Math.round(calls * mult);
  const powerLlmCostPerUser = costPerCall * powerUserCalls;
  const powerTotalVarCost = powerLlmCostPerUser + paymentFeePerUser;
  const powerGrossProfitPerUser = price - powerTotalVarCost;
  const powerGrossMarginPct = price > 0 ? (powerGrossProfitPerUser / price) * 100 : 0;
  const powerUserUnderwater = powerGrossProfitPerUser < 0;

  // Safe monthly request cap so even power users never go negative (keep >= 20% margin floor or break-even)
  const netRevenueAfterFees = Math.max(0, price - paymentFeePerUser);
  const breakEvenCallsPerUser = costPerCall > 0 ? Math.floor(netRevenueAfterFees / costPerCall) : Infinity;
  const safeCapAt30PctMargin = costPerCall > 0 ? Math.floor((price * 0.7 - paymentFeePerUser) / costPerCall) : Infinity;

  // Recommended minimum price to achieve target gross margin on average user:
  // price * (1 - feePct - targetMargin) >= avgLlmCostPerUser + feeFixed
  const denom = 1 - feePct - targetMargin;
  const recommendedMinPrice =
    denom > 0.01 ? Math.ceil((avgLlmCostPerUser + feeFixed) / denom) : null;

  // Business-level MRR, net profit, break-even users, LTV
  const mrr = price * users;
  const totalLlmSpend = avgLlmCostPerUser * users;
  const totalPaymentFees = paymentFeePerUser * users;
  const totalGrossProfit = mrr - totalLlmSpend - totalPaymentFees;
  const monthlyNetProfit = totalGrossProfit - fixedCosts;
  const breakEvenUsers = avgGrossProfitPerUser > 0 ? Math.ceil(fixedCosts / avgGrossProfitPerUser) : Infinity;

  const avgLifetimeMonths = 100 / churn;
  const ltvGrossProfit = avgGrossProfitPerUser * avgLifetimeMonths;
  const maxSafeCac = ltvGrossProfit / 3; // classic 3:1 LTV:CAC guardrail

  return {
    price,
    calls,
    costPerCall,
    paymentFeePerUser,
    avgLlmCostPerUser,
    avgTotalVarCost,
    avgGrossProfitPerUser,
    avgGrossMarginPct,
    powerUserCalls,
    powerLlmCostPerUser,
    powerTotalVarCost,
    powerGrossProfitPerUser,
    powerGrossMarginPct,
    powerUserUnderwater,
    breakEvenCallsPerUser,
    safeCapAt30PctMargin: Number.isFinite(safeCapAt30PctMargin) ? Math.max(0, safeCapAt30PctMargin) : Infinity,
    recommendedMinPrice,
    users,
    mrr,
    totalLlmSpend,
    totalPaymentFees,
    totalGrossProfit,
    fixedCosts,
    monthlyNetProfit,
    breakEvenUsers,
    avgLifetimeMonths,
    ltvGrossProfit,
    maxSafeCac,
    targetMarginPct: Math.round(targetMargin * 100),
  };
}

export function buildPricingMemo(res, modelName, processorName) {
  const usd = (n) => `$${Number(n || 0).toFixed(2)}`;
  const pct = (n) => `${Number(n || 0).toFixed(1)}%`;
  return [
    `## AI SaaS Unit Economics Memo ($${res.price}/mo)`,
    `- **Model:** ${modelName} | **Payment:** ${processorName}`,
    `- **Cost per Request:** $${res.costPerCall.toFixed(5)} (${res.calls} avg calls/mo -> ${usd(res.avgLlmCostPerUser)} LLM COGS + ${usd(res.paymentFeePerUser)} fee)`,
    `- **Average User Gross Margin:** ${pct(res.avgGrossMarginPct)} (${usd(res.avgGrossProfitPerUser)}/user/mo)`,
    `- **Power User (${res.powerUserCalls} calls/mo):** ${pct(res.powerGrossMarginPct)} (${usd(res.powerGrossProfitPerUser)}/user/mo) ${res.powerUserUnderwater ? '⚠️ LOSING MONEY — ADD USAGE CAP!' : '✅ Profitable'}`,
    `- **Recommended Fair-Use Cap:** ${Number.isFinite(res.breakEvenCallsPerUser) ? `${res.breakEvenCallsPerUser.toLocaleString('en-US')} calls/mo break-even (${res.safeCapAt30PctMargin.toLocaleString('en-US')} calls/mo for 30% floor)` : 'Unlimited'}`,
    `- **Min Price for ${res.targetMarginPct}% Target Margin:** ${res.recommendedMinPrice ? `$${res.recommendedMinPrice}/mo` : 'N/A'}`,
    `- **At ${res.users} Paid Users:** MRR $${res.mrr.toLocaleString('en-US')} | Net Profit ${usd(res.monthlyNetProfit)}/mo | Break-even: ${Number.isFinite(res.breakEvenUsers) ? `${res.breakEvenUsers} users` : 'Unprofitable'} | Max Safe CAC (3:1): ${usd(res.maxSafeCac)}`,
    ``,
    `Calculated locally with zero uploads: https://wei1212wei.github.io/ai-saas-pricing-calc/`,
  ].join('\n');
}
