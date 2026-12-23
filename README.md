
```
Pricerush
├─ apps
│  ├─ api
│  │  ├─ .prettierrc
│  │  ├─ drizzle
│  │  │  ├─ 0000_sad_runaways.sql
│  │  │  ├─ 0001_soft_roland_deschain.sql
│  │  │  ├─ 0002_faithful_swarm.sql
│  │  │  ├─ 0003_daffy_stephen_strange.sql
│  │  │  ├─ 0004_sleepy_khan.sql
│  │  │  ├─ 0005_icy_steel_serpent.sql
│  │  │  └─ meta
│  │  │     ├─ 0000_snapshot.json
│  │  │     ├─ 0001_snapshot.json
│  │  │     ├─ 0002_snapshot.json
│  │  │     ├─ 0003_snapshot.json
│  │  │     ├─ 0004_snapshot.json
│  │  │     ├─ 0005_snapshot.json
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
│  │  │  ├─ atb
│  │  │  │  ├─ atb.module.ts
│  │  │  │  ├─ atb.service.ts
│  │  │  │  └─ request_consumer
│  │  │  │     ├─ atb-row-mapper.ts
│  │  │  │     ├─ atb.fetcher.ts
│  │  │  │     ├─ atb.parser.spec.ts
│  │  │  │     ├─ atb.parser.ts
│  │  │  │     └─ atb.types.ts
│  │  │  ├─ blyzenko
│  │  │  │  ├─ blyzenko.module.ts
│  │  │  │  ├─ blyzenko.service.ts
│  │  │  │  └─ request_consumer
│  │  │  │     ├─ blyzenko-row-mapper.ts
│  │  │  │     ├─ blyzenko.fetcher.ts
│  │  │  │     ├─ blyzenko.parser.spec.ts
│  │  │  │     ├─ blyzenko.parser.ts
│  │  │  │     └─ blyzenko.types.ts
│  │  │  ├─ collectors
│  │  │  │  ├─ collector-dispatcher.service.ts
│  │  │  │  └─ collectors.module.ts
│  │  │  ├─ db.ts
│  │  │  ├─ kafka
│  │  │  │  ├─ kafka-consumer.service.ts
│  │  │  │  ├─ kafka-producer.service.ts
│  │  │  │  └─ kafka.module.ts
│  │  │  ├─ main.ts
│  │  │  ├─ retailers
│  │  │  │  └─ retailer-collector.interface.ts
│  │  │  ├─ rukavychka
│  │  │  │  ├─ request_consumer
│  │  │  │  │  ├─ rukavychka-row-mapper.ts
│  │  │  │  │  ├─ rukavychka.fetcher.ts
│  │  │  │  │  ├─ rukavychka.parser.spec.ts
│  │  │  │  │  ├─ rukavychka.parser.ts
│  │  │  │  │  └─ rukavychka.types.ts
│  │  │  │  ├─ rukavychka.module.ts
│  │  │  │  └─ rukavychka.service.ts
│  │  │  ├─ silpo
│  │  │  │  ├─ request_consumer
│  │  │  │  │  ├─ silpo-row-mapper.ts
│  │  │  │  │  ├─ silpo.fetcher.ts
│  │  │  │  │  ├─ silpo.parser.spec.ts
│  │  │  │  │  ├─ silpo.parser.ts
│  │  │  │  │  └─ silpo.types.ts
│  │  │  │  ├─ silpo.module.ts
│  │  │  │  └─ silpo.service.ts
│  │  │  └─ zakaz
│  │  │     ├─ request_consumer
│  │  │     │  ├─ zakaz-api.client.ts
│  │  │     │  ├─ zakaz-api.types.ts
│  │  │     │  └─ zakaz-row-mapper.ts
│  │  │     ├─ zakaz-collector.service.ts
│  │  │     └─ zakaz.module.ts
│  │  ├─ tsconfig.build.json
│  │  └─ tsconfig.json
│  ├─ normalizer
│  │  ├─ .prettierrc
│  │  ├─ eslint.config.mjs
│  │  ├─ nest-cli.json
│  │  ├─ package.json
│  │  ├─ src
│  │  │  ├─ app.module.ts
│  │  │  ├─ brand-registry.spec.ts
│  │  │  ├─ brand-registry.ts
│  │  │  ├─ db.ts
│  │  │  ├─ kafka
│  │  │  │  ├─ consumer.ts
│  │  │  │  └─ producer.ts
│  │  │  ├─ main.ts
│  │  │  ├─ normalize-product.spec.ts
│  │  │  ├─ normalize-product.ts
│  │  │  ├─ price-diff-detector.ts
│  │  │  ├─ process-raw-price.ts
│  │  │  ├─ product-alias.ts
│  │  │  ├─ product-matcher.spec.ts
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