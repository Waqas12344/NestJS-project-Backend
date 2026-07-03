import {
  ArcjetGuard,
  ArcjetModule as ArcjetNestModule,
  shield,
  slidingWindow,
} from '@arcjet/nest';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

@Global()
@Module({
  imports: [
    ArcjetNestModule.forRootAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        key: configService.getOrThrow<string>('ARCJET_KEY'),
        rules: [
          shield({ mode: 'LIVE' }),
          slidingWindow({
            mode: 'LIVE',
            interval: 60,
            max: 2,
          }),
        ],
      }),
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ArcjetGuard,
    },
  ],
})
export class ArcjetModule {}
