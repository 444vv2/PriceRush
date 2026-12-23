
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
│  │  │  ├─ 0006_odd_rhodey.sql
│  │  │  ├─ 0007_common_daredevil.sql
│  │  │  ├─ 0008_pink_firebrand.sql
│  │  │  ├─ 0009_supreme_captain_stacy.sql
│  │  │  └─ meta
│  │  │     ├─ 0000_snapshot.json
│  │  │     ├─ 0001_snapshot.json
│  │  │     ├─ 0002_snapshot.json
│  │  │     ├─ 0003_snapshot.json
│  │  │     ├─ 0004_snapshot.json
│  │  │     ├─ 0005_snapshot.json
│  │  │     ├─ 0006_snapshot.json
│  │  │     ├─ 0007_snapshot.json
│  │  │     ├─ 0008_snapshot.json
│  │  │     ├─ 0009_snapshot.json
│  │  │     └─ _journal.json
│  │  ├─ drizzle.config.ts
│  │  ├─ eslint.config.mjs
│  │  ├─ nest-cli.json
│  │  ├─ package.json
│  │  ├─ src
│  │  │  ├─ app.module.ts
│  │  │  ├─ auth
│  │  │  │  ├─ auth.controller.ts
│  │  │  │  ├─ auth.module.ts
│  │  │  │  ├─ auth.service.ts
│  │  │  │  ├─ github-auth.guard.ts
│  │  │  │  ├─ google-auth.guard.ts
│  │  │  │  ├─ jwt-auth.guard.ts
│  │  │  │  └─ strategies
│  │  │  │     ├─ github.strategy.ts
│  │  │  │     ├─ google.strategy.ts
│  │  │  │     └─ jwt.strategy.ts
│  │  │  ├─ cart
│  │  │  │  ├─ cart-item-fields.resolver.ts
│  │  │  │  ├─ cart.module.ts
│  │  │  │  ├─ cart.resolver.ts
│  │  │  │  ├─ cart.service.ts
│  │  │  │  └─ models
│  │  │  │     └─ cart-item.model.ts
│  │  │  ├─ common
│  │  │  │  ├─ current-user.decorator.ts
│  │  │  │  ├─ gql-auth.guard.ts
│  │  │  │  └─ scalars
│  │  │  │     └─ decimal.scalar.ts
│  │  │  ├─ db
│  │  │  │  ├─ drizzle.module.ts
│  │  │  │  └─ seed.ts
│  │  │  ├─ favorites
│  │  │  │  ├─ favorites.module.ts
│  │  │  │  ├─ favorites.resolver.ts
│  │  │  │  └─ favorites.service.ts
│  │  │  ├─ kafka
│  │  │  │  └─ producer.ts
│  │  │  ├─ main.ts
│  │  │  ├─ price-history
│  │  │  │  ├─ models
│  │  │  │  │  ├─ price-history-period.enum.ts
│  │  │  │  │  └─ price-point.model.ts
│  │  │  │  ├─ price-history.module.ts
│  │  │  │  ├─ price-history.resolver.ts
│  │  │  │  └─ price-history.service.ts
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
│  │  ├─ tsconfig.json
│  │  └─ uploads
│  │     └─ avatars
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
│  │  │  ├─ db.ts
│  │  │  ├─ kafka
│  │  │  │  ├─ consumer.ts
│  │  │  │  └─ producer.ts
│  │  │  ├─ main.ts
│  │  │  ├─ matching
│  │  │  │  ├─ brand-registry.spec.ts
│  │  │  │  ├─ brand-registry.ts
│  │  │  │  ├─ normalize-product.spec.ts
│  │  │  │  ├─ normalize-product.ts
│  │  │  │  ├─ product-alias.ts
│  │  │  │  ├─ product-matcher.spec.ts
│  │  │  │  └─ product-matcher.ts
│  │  │  ├─ pricing
│  │  │  │  └─ price-diff-detector.ts
│  │  │  └─ process-raw-price.ts
│  │  ├─ tsconfig.build.json
│  │  └─ tsconfig.json
│  ├─ notifier
│  │  ├─ .prettierrc
│  │  ├─ eslint.config.mjs
│  │  ├─ nest-cli.json
│  │  ├─ package.json
│  │  ├─ src
│  │  │  ├─ app.module.ts
│  │  │  ├─ db.ts
│  │  │  ├─ main.ts
│  │  │  ├─ product-notificate.ts
│  │  │  ├─ telegram
│  │  │  │  └─ telegram-link.service.ts
│  │  │  └─ utils
│  │  │     ├─ format-date.spec.ts
│  │  │     └─ format-date.ts
│  │  ├─ tsconfig.build.json
│  │  └─ tsconfig.json
│  └─ web
│     ├─ eslint.config.mjs
│     ├─ next-env.d.ts
│     ├─ next.config.ts
│     ├─ package-lock.json
│     ├─ package.json
│     ├─ postcss.config.mjs
│     ├─ public
│     │  └─ logos
│     │     ├─ atb.png
│     │     ├─ auchan.png
│     │     ├─ blyzenko.png
│     │     ├─ metro.png
│     │     ├─ novus.png
│     │     ├─ rukavychka.png
│     │     └─ silpo.png
│     ├─ src
│     │  ├─ app
│     │  │  ├─ (app)
│     │  │  │  ├─ account
│     │  │  │  │  └─ page.tsx
│     │  │  │  ├─ cart
│     │  │  │  │  ├─ page.tsx
│     │  │  │  │  └─ [storeId]
│     │  │  │  │     └─ page.tsx
│     │  │  │  ├─ dashboard
│     │  │  │  │  └─ page.tsx
│     │  │  │  ├─ favorites
│     │  │  │  │  └─ page.tsx
│     │  │  │  ├─ layout.tsx
│     │  │  │  ├─ products
│     │  │  │  │  └─ [productId]
│     │  │  │  │     └─ page.tsx
│     │  │  │  └─ stores
│     │  │  │     └─ [storeId]
│     │  │  │        └─ page.tsx
│     │  │  ├─ (auth)
│     │  │  │  ├─ forgot-password
│     │  │  │  │  └─ page.tsx
│     │  │  │  ├─ layout.tsx
│     │  │  │  ├─ login
│     │  │  │  │  └─ page.tsx
│     │  │  │  ├─ register
│     │  │  │  │  └─ page.tsx
│     │  │  │  └─ reset-password
│     │  │  │     └─ page.tsx
│     │  │  ├─ auth
│     │  │  │  └─ callback
│     │  │  │     └─ page.tsx
│     │  │  ├─ globals.css
│     │  │  ├─ layout.tsx
│     │  │  └─ page.tsx
│     │  ├─ components
│     │  │  ├─ layout
│     │  │  │  ├─ ChainFilterList.tsx
│     │  │  │  ├─ nav-icons.tsx
│     │  │  │  └─ Sidebar.tsx
│     │  │  └─ ui
│     │  │     ├─ Button.tsx
│     │  │     ├─ Divider.tsx
│     │  │     ├─ FormField.tsx
│     │  │     ├─ icons.tsx
│     │  │     └─ Input.tsx
│     │  ├─ features
│     │  │  ├─ account
│     │  │  │  ├─ api.ts
│     │  │  │  ├─ components
│     │  │  │  │  ├─ AvatarUploader.tsx
│     │  │  │  │  ├─ ChangePasswordForm.tsx
│     │  │  │  │  ├─ ChangePasswordModal.tsx
│     │  │  │  │  └─ ProfileCard.tsx
│     │  │  │  ├─ types.ts
│     │  │  │  └─ useCurrentUser.ts
│     │  │  ├─ auth
│     │  │  │  ├─ api.ts
│     │  │  │  ├─ auth.config.ts
│     │  │  │  ├─ components
│     │  │  │  │  ├─ AuthCard.tsx
│     │  │  │  │  ├─ AuthShell.tsx
│     │  │  │  │  ├─ CredentialsForm.tsx
│     │  │  │  │  ├─ ForgotPasswordForm.tsx
│     │  │  │  │  ├─ OAuthButtons.tsx
│     │  │  │  │  ├─ ResetPasswordForm.tsx
│     │  │  │  │  └─ ValueProps.tsx
│     │  │  │  ├─ useCredentialsAuth.ts
│     │  │  │  ├─ useOAuthRedirect.ts
│     │  │  │  └─ validation.ts
│     │  │  ├─ cart
│     │  │  │  ├─ aggregate.ts
│     │  │  │  ├─ api.ts
│     │  │  │  ├─ components
│     │  │  │  │  ├─ AddToCartButton.tsx
│     │  │  │  │  ├─ CartLineRow.tsx
│     │  │  │  │  ├─ QuantityStepper.tsx
│     │  │  │  │  ├─ ReplaceProductModal.tsx
│     │  │  │  │  └─ StoreSummaryCard.tsx
│     │  │  │  ├─ types.ts
│     │  │  │  ├─ useCart.ts
│     │  │  │  └─ useCartPrices.ts
│     │  │  ├─ catalog
│     │  │  │  └─ types.ts
│     │  │  ├─ favorites
│     │  │  │  ├─ api.ts
│     │  │  │  ├─ components
│     │  │  │  │  ├─ FavoriteButton.tsx
│     │  │  │  │  └─ FavoriteProductCard.tsx
│     │  │  │  ├─ useFavorite.ts
│     │  │  │  └─ useFavorites.ts
│     │  │  ├─ products
│     │  │  │  ├─ api.ts
│     │  │  │  ├─ components
│     │  │  │  │  ├─ PriceComparisonGrid.tsx
│     │  │  │  │  ├─ PriceHistoryChart.tsx
│     │  │  │  │  ├─ PriceSparkline.tsx
│     │  │  │  │  └─ ProductHero.tsx
│     │  │  │  ├─ format.ts
│     │  │  │  ├─ usePriceComparison.ts
│     │  │  │  └─ usePriceHistory.ts
│     │  │  ├─ search
│     │  │  │  ├─ api.ts
│     │  │  │  ├─ components
│     │  │  │  │  ├─ SearchBar.tsx
│     │  │  │  │  └─ SearchResultsDropdown.tsx
│     │  │  │  └─ useProductSearch.ts
│     │  │  └─ stores
│     │  │     ├─ api.ts
│     │  │     ├─ chains.ts
│     │  │     ├─ components
│     │  │     │  ├─ DiscountProductCard.tsx
│     │  │     │  └─ StoreChainCard.tsx
│     │  │     ├─ types.ts
│     │  │     ├─ useStoreChains.ts
│     │  │     └─ useStoreDiscounts.ts
│     │  ├─ lib
│     │  │  ├─ api-client.ts
│     │  │  ├─ cn.ts
│     │  │  └─ graphql-client.ts
│     │  └─ stores
│     │     ├─ auth-store.ts
│     │     ├─ chain-filter-store.ts
│     │     └─ components
│     │        └─ DiscountProductCard.tsx
│     └─ tsconfig.json
├─ docker-compose.yaml
├─ docs
│  ├─ api_contract.yaml
│  ├─ ARСHITECTURE.MD
│  ├─ Gemini_Generated_Image_32n4fv32n4fv32n4.jpg
│  ├─ README.md
│  └─ schema.graphql
├─ EE.MD
├─ infra
│  └─ postgres
│     └─ init
├─ package-lock.json
├─ package.json
├─ packages
│  └─ shared-types
│     ├─ barcode.ts
│     ├─ index.ts
│     ├─ kafka-messages.ts
│     ├─ kafka-topics.ts
│     ├─ package.json
│     ├─ schema.ts
│     └─ tsconfig.build.json
└─ README.md

```