import { Module } from '@nestjs/common';
import { ZakazModule } from '../zakaz/zakaz.module';
import { ZakazCollectorService } from '../zakaz/zakaz-collector.service';
import { RETAILER_COLLECTORS } from '../retailers/retailer-collector.interface';
import { CollectorDispatcherService } from './collector-dispatcher.service';
import { KafkaModule } from '../kafka/kafka.module';
import { AtbModule } from '../atb/atb.module';
import { AtbService } from '../atb/atb.service';
import { RukavychkaModule } from '../rukavychka/rukavychka.module';
import { RukavychkaService } from '../rukavychka/rukavychka.service';
import { BlyzenkoModule } from '../blyzenko/blyzenko.module';
import { BlyzenkoService } from '../blyzenko/blyzenko.service';
import { SilpoModule } from '../silpo/silpo.module';
import { SilpoService } from '../silpo/silpo.service';


@Module({
  imports: [
    KafkaModule,
    ZakazModule,
    AtbModule,
    RukavychkaModule,
    BlyzenkoModule,
    SilpoModule,
  ],
  providers: [
    {
      provide: RETAILER_COLLECTORS,
      useFactory: (
        zakaz: ZakazCollectorService,
        atb: AtbService,
        rukavychka: RukavychkaService,
        blyzenko: BlyzenkoService,
        silpo: SilpoService,
      ) => [zakaz, atb, rukavychka, blyzenko, silpo],
      inject: [
        ZakazCollectorService,
        AtbService,
        RukavychkaService,
        BlyzenkoService,
        SilpoService,
      ],
    },
    CollectorDispatcherService,
  ],
})
export class CollectorsModule {}
