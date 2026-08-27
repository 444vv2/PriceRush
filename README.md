
```
Pricerush
├─ apps
│  ├─ api
│  │  ├─ .prettierrc
│  │  ├─ drizzle
│  │  │  ├─ 0000_sad_runaways.sql
│  │  │  ├─ 0001_soft_roland_deschain.sql
│  │  │  ├─ 0002_faithful_swarm.sql
│  │  │  └─ meta
│  │  │     ├─ 0000_snapshot.json
│  │  │     ├─ 0001_snapshot.json
│  │  │     ├─ 0002_snapshot.json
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
│  │  │  │  └─ seed.ts
│  │  │  ├─ kafka
│  │  │  │  └─ producer.ts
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
│  │  │  ├─ scheduler
│  │  │  │  ├─ scheduler.module.ts
│  │  │  │  └─ scheduler.service.ts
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
│  │  ├─ .prettierrc
│  │  ├─ eslint.config.mjs
│  │  ├─ nest-cli.json
│  │  ├─ package-lock.json
│  │  ├─ package.json
│  │  ├─ README.md
│  │  ├─ src
│  │  │  ├─ app.module.ts
│  │  │  ├─ collect-zakaz.ts
│  │  │  ├─ db.ts
│  │  │  ├─ kafka
│  │  │  │  ├─ consumer.ts
│  │  │  │  └─ producer.ts
│  │  │  ├─ main.ts
│  │  │  ├─ run-collect-zakaz.ts
│  │  │  └─ zakaz
│  │  │     ├─ zakaz-api.client.ts
│  │  │     ├─ zakaz-api.types.ts
│  │  │     └─ zakaz-row-mapper.ts
│  │  ├─ tsconfig.build.json
│  │  └─ tsconfig.json
│  ├─ normalizer
│  │  ├─ .prettierrc
│  │  ├─ eslint.config.mjs
│  │  ├─ nest-cli.json
│  │  ├─ package.json
│  │  ├─ src
│  │  │  ├─ app.module.ts
│  │  │  ├─ db.ts
│  │  │  ├─ kafka
│  │  │  │  ├─ consumer.ts
│  │  │  │  └─ producer.ts
│  │  │  ├─ main.ts
│  │  │  ├─ price-diff-detector.ts
│  │  │  ├─ process-raw-price.ts
│  │  │  ├─ product-alias.ts
│  │  │  └─ product-matcher.ts
│  │  ├─ tsconfig.build.json
│  │  └─ tsconfig.json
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
├─ packages
│  └─ shared-types
│     ├─ index.ts
│     ├─ kafka-messages.ts
│     ├─ kafka-topics.ts
│     ├─ package.json
│     ├─ schema.ts
│     └─ tsconfig.build.json
├─ README.md
└─ tst.md

```