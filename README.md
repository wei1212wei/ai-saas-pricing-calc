# AI SaaS Pricing, LLM Gross Margin & Power-User Cap Calculator (MIT)

100% browser-local, zero-backend unit economics simulator for AI SaaS founders & indie builders:

- **Use Free Online (Zero Uploads):** https://wei1212wei.github.io/ai-saas-pricing-calc/
- **All 29 Free Zero-Backend Tools:** https://wei1212wei.github.io/

## What It Solves
1. **Real LLM API COGS per user** across Claude Sonnet/Haiku, GPT-4.1/mini, Gemini 2.5 Pro/Flash, DeepSeek V3, or custom per-1M pricing — including prompt cache hit rates (`0%–95%`).
2. **Power-User ("Whale") Loss Detection:** Flags when heavy top-10% users turn flat-rate subscriptions negative and calculates exact monthly fair-use call caps.
3. **Payment / MoR Fee Drag:** Models Stripe (`2.9%+$0.30`), Paddle/Lemon Squeezy (`5%+$0.50`), Polar (`4%+$0.40`), and Gumroad (`10%+$0.50`).
4. **Business Viability:** Outputs recommended minimum monthly price for target gross margin (`70–85%`), break-even paid users, Gross LTV, and 3:1 max safe CAC + 1-click Markdown pricing memo.

## Local Unit Tests (Node 18+)
```bash
node --test calc.test.mjs
```

## License
MIT
