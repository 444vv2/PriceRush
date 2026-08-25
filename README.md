
```
Pricerush
├─ apps
│  ├─ api
│  │  ├─ .prettierrc
│  │  ├─ drizzle
│  │  │  ├─ 0000_sad_runaways.sql
│  │  │  └─ meta
│  │  │     ├─ 0000_snapshot.json
│  │  │     └─ _journal.json
│  │  ├─ drizzle.config.ts
│  │  ├─ eslint.config.mjs
│  │  ├─ nest-cli.json
│  │  ├─ package-lock.json
│  │  ├─ package.json
│  │  ├─ src
│  │  │  ├─ app.module.ts
│  │  │  ├─ auth
│  │  │  │  ├─ auth.controller.ts
│  │  │  │  ├─ auth.module.ts
│  │  │  │  ├─ auth.service.ts
│  │  │  │  ├─ jwt-auth.guard.ts
│  │  │  │  └─ strategies
│  │  │  │     ├─ github.strategy.ts
│  │  │  │     ├─ google.strategy.ts
│  │  │  │     └─ jwt.strategy.ts
│  │  │  ├─ common
│  │  │  │  └─ scalars
│  │  │  │     └─ decimal.scalar.ts
│  │  │  ├─ db
│  │  │  │  ├─ drizzle.module.ts
│  │  │  │  ├─ schema.ts
│  │  │  │  └─ seed.ts
│  │  │  ├─ main.ts
│  │  │  ├─ prices
│  │  │  │  ├─ models
│  │  │  │  │  ├─ discount-page.model.ts
│  │  │  │  │  └─ price.model.ts
│  │  │  │  ├─ prices.module.ts
│  │  │  │  ├─ prices.resolver.ts
│  │  │  │  ├─ prices.service.ts
│  │  │  │  └─ product-price-fields.resolver.ts
│  │  │  ├─ products
│  │  │  │  ├─ models
│  │  │  │  │  └─ product.model.ts
│  │  │  │  ├─ products.module.ts
│  │  │  │  ├─ products.resolver.ts
│  │  │  │  └─ products.service.ts
│  │  │  ├─ schema.gql
│  │  │  └─ stores
│  │  │     ├─ models
│  │  │     │  └─ store.model.ts
│  │  │     ├─ stores.module.ts
│  │  │     ├─ stores.resolver.ts
│  │  │     └─ stores.service.ts
│  │  ├─ tsconfig.build.json
│  │  └─ tsconfig.json
│  ├─ collector
│  ├─ normalizer
│  ├─ notifier
│  └─ web
├─ docker-compose.yaml
├─ docs
│  ├─ api_contract.yaml
│  ├─ ARСHITECTURE.MD
│  ├─ README.md
│  └─ schema.graphql
├─ infra
│  └─ postgres
│     └─ init
├─ package-lock.json
├─ package.json
├─ README.md
└─ упу.txt

```