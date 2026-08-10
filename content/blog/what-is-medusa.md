---
title: "What Is Medusa? The Open-Source Commerce Platform, Explained"
slug: what-is-medusa
excerpt: "Medusa is a TypeScript commerce framework you run yourself. Here is what that actually means, who it suits, who it does not, and how it differs from every hosted platform you have used."
metaTitle: "What Is Medusa? Open-Source Commerce Platform Explained"
metaDescription: "A clear explanation of MedusaJS: what it is, how the architecture works, what it costs to run, and when it beats Shopify or a hosted platform."
focusKeyword: "what is medusa"
publishedAt: 2025-09-16
updatedAt: 2026-08-04
category: medusa
tags: [medusa, medusa-v2, architecture, headless]
author: shubham-verma
---

Most explanations of Medusa start with a feature list. That is the wrong end. What Medusa is, structurally, is a **commerce framework you install into your own Node application** — closer to Next.js than to Shopify. Everything else follows from that one fact.

:::note Key takeaways
- Medusa is open source, TypeScript-native and self-hosted. There is no platform fee and no vendor who can suspend you.
- Architecture is modular: commerce domains are packages, custom logic lives in modules and workflows, and the admin is a customisable React app.
- It replaces a hosted platform *and* the app ecosystem around it — which is where the real cost comparison happens.
- It needs a developer. If you cannot deploy and operate a Node app, use a hosted platform until you can.
:::

## The one-paragraph version

Medusa is an open-source commerce platform built in TypeScript. You install it as a Node application, point it at a Postgres database, and get a complete commerce backend: products, variants, inventory, carts, orders, customers, regions, pricing, promotions, fulfilment and payments — all exposed over REST APIs. You then build whatever storefront you want against those APIs, usually in [Next.js](/blog/medusa-nextjs-storefront). The admin dashboard ships with it.

The difference from a hosted platform is not features. It is **who owns the runtime**. Your Medusa app runs on your infrastructure, against your database, with your code in the request path.

## How the architecture actually works

Medusa v2 restructured the platform around four ideas. If you understand these four, you understand the system.

### Modules

A module is a self-contained commerce domain: its own data models, its own service, its own migrations. The Product module owns products. The Cart module owns carts. Your `subscriptions` module owns subscriptions. Modules do not import each other's internals — they are isolated by design, which is what makes replacing one viable.

```ts title=src/modules/blog/index.ts
import { Module } from "@medusajs/framework/utils"
import BlogModuleService from "./service"

export const BLOG_MODULE = "blog"

export default Module(BLOG_MODULE, {
  service: BlogModuleService,
})
```

Register it in config and it is resolvable everywhere:

```ts title=medusa-config.ts
module.exports = defineConfig({
  modules: [
    {
      resolve: "./src/modules/blog",
    },
  ],
})
```

Full detail in [Medusa v2 modules explained](/blog/medusa-v2-modules-explained).

### Workflows

Business processes that span modules are written as workflows: a sequence of steps, each of which can define a compensation function that undoes it. If step four fails, steps three, two and one roll back. Placing an order — reserve inventory, authorise payment, create the order, send the confirmation — is a workflow, and so is anything custom you build. See [workflows explained](/blog/medusa-workflows-explained).

### Module links

Because modules are isolated, you cannot add a foreign key from your module's table to the Product table. Links solve this: a defined relationship between records in two modules, resolved by the query layer without coupling the modules themselves. [How module links work](/blog/medusa-module-links).

### The container

Everything resolvable — services, the logger, the query layer, your modules — lives in a dependency container. Steps, API routes and subscribers receive it. [The Medusa container](/blog/medusa-dependency-container).

## What you get out of the box

| Capability | Included | Notes |
| --- | --- | --- |
| Products, variants, options | Yes | Arbitrary option sets, no variant ceiling |
| Inventory and stock locations | Yes | Multi-location, reservations |
| Carts and checkout | Yes | Fully customisable via workflows |
| Orders, returns, exchanges, claims | Yes | Edits and swaps included |
| Customers and groups | Yes | Auth is a separate module |
| Regions, multi-currency, tax | Yes | Per-region rules — see [multi-region](/blog/medusa-multi-region) |
| Promotions and campaigns | Yes | Rule-based |
| Payments | Provider modules | Stripe official; anything else pluggable |
| Fulfilment and shipping | Provider modules | Custom providers straightforward |
| Admin dashboard | Yes | React, extensible with widgets and routes |
| Storefront | No | You build it — usually Next.js |
| Hosting | No | Yours |

That last pair is the trade. Medusa gives you the commerce engine and the admin; the storefront and the infrastructure are your responsibility.

## Who Medusa is right for

We recommend it when at least two of these are true:

- **Your business logic does not fit a standard checkout.** Subscriptions with unusual billing, B2B quoting and net terms, marketplaces with vendor payouts, regulated categories with per-jurisdiction rules.
- **You are in a category platforms avoid.** Nicotine, firearms adjacent, CBD, supplements, adult. See [the vape and Shopify problem](/blog/shopify-vape-ban-migrate-to-medusa).
- **Platform and app fees have become a real line item.** Once you are past roughly $5M GMV, the percentage-of-revenue model starts to look like a tax on growth.
- **You have or can hire engineering.** This is the hard requirement.

## Who it is wrong for

Honestly: most small stores. If you sell 40 SKUs, do not need custom checkout logic, and have no developer, Shopify will serve you better and cost you less. Medusa's advantages are all advantages of *control*, and control has an operating cost. Paying that cost to avoid a $39/month subscription is a bad trade.

The other bad fit is teams who want open source for ideological reasons but plan to staff it with nobody. An unmaintained Medusa deployment is worse than a hosted platform in every measurable way.

## What it costs to run

There is no licence fee. The costs are infrastructure and people:

| Item | Typical monthly |
| --- | --- |
| Application hosting | $20–200 |
| Postgres (managed) | $20–200 |
| Redis (events, cache) | $10–50 |
| File storage / CDN | $10–100 |
| Search (Meilisearch or Algolia) | $0–150 |
| Monitoring | $0–100 |

Call it $100–500/month for a mid-size store, plus whatever your engineering time costs. Compare that against platform fees, transaction surcharges and the app stack it replaces — the honest comparison is in [headless commerce TCO](/blog/headless-commerce-tco).

## Getting started

```bash
npx create-medusa-app@latest my-store
```

That scaffolds the backend and optionally a Next.js storefront, runs migrations and seeds sample data. From there, [installing Medusa v2](/blog/install-medusa-v2) covers the setup properly, and [the project structure guide](/blog/medusa-project-structure) explains what all the directories are for.

## The five things people get wrong about Medusa

**"It is a Shopify alternative."** Only in the sense that a framework is an alternative to a product. Shopify is something you use; Medusa is something you build with. Teams that evaluate them as like-for-like consistently under-budget the storefront and the operations.

**"Open source means free."** The licence is free. The engineering is not, and it is the larger number. Price the retainer before the comparison, not after.

**"Headless means faster."** Headless makes fast *possible* by removing a themed rendering layer you do not control. It does not make it automatic — plenty of headless storefronts are slower than the Shopify theme they replaced, usually through [over-fetching](/blog/medusa-storefront-performance).

**"We will migrate everything in a month."** Catalog, yes. Subscriptions, ERP integrations and the one weird pricing rule, no. See [migration planning](/blog/migrating-to-medusa).

**"We need Medusa because we are growing."** Growth alone is not a reason. A constraint is. If Shopify is not stopping you doing something specific, growth just means you will pay more for a thing that works.

## A two-week evaluation that gives a real answer

Rather than reading comparisons, build the thing you are least sure about:

| Day | Work |
| --- | --- |
| 1–2 | `create-medusa-app`, seed data, admin walkthrough |
| 3–5 | Model your hardest domain object as a module with links |
| 6–8 | Build the business rule that your current platform cannot express |
| 9–10 | Wire your actual payment provider in test mode, complete an order |
| 11–12 | Deploy to a staging environment, measure a product page |
| 13–14 | Write down what took longer than expected |

Two weeks of a developer's time answers the question better than any amount of evaluation, and the prototype is not wasted — it becomes the spike for the real build.

---

Medusa is the right answer when your commerce logic is a competitive advantage rather than a commodity. If you are weighing it against your current platform, [we do this assessment](/contact) — usually in a week.

## FAQ

### Is Medusa free?

The core platform is open source under the MIT licence, so there is no licence fee and no revenue share. You pay for hosting, a database, and the engineering time to build and operate it. Medusa also offers a commercial cloud product; using it is optional, and the self-hosted path has no functional ceiling.

### Is Medusa better than Shopify?

Different, not better. Shopify wins on time-to-launch, operational simplicity and its app ecosystem. Medusa wins on control, custom business logic, cost at scale, and not being subject to anyone's acceptable use policy. A store with standard requirements is usually better off on Shopify. See [Medusa vs Shopify](/blog/medusa-vs-shopify) for the detailed comparison.

### What is the difference between Medusa v1 and v2?

Version 2 rebuilt the internals around isolated modules, workflows with compensation, and module links, replacing v1's entity and service inheritance model. Customisations are cleaner and upgrades far less painful, but v1 code does not port directly. Any new build should start on v2.

### Do I need to know TypeScript to use Medusa?

To customise it, yes — Medusa is written in TypeScript and your modules, workflows and API routes will be too. Merchandising and order operations happen in the admin dashboard and need no code at all.

### Can Medusa handle high traffic?

Yes. It is a stateless Node application in front of Postgres, so it scales the way any such application does: horizontal app instances, read replicas, Redis-backed events and caching, and a CDN in front of the storefront. [Scaling Medusa](/blog/scaling-medusa) covers the specifics.

### Does Medusa come with a storefront?

Not as part of the core, but there is an official Next.js starter that implements browsing, cart, checkout and account, and it is the usual starting point. You are free to build against the Store API with any framework instead.
