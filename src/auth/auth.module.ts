import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

import { User } from '../users/users.entity';

import { ArcjetModule } from '@arcjet/nest';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
    detectBot,
    filter,
    sensitiveInfo,
    shield,
    tokenBucket,
} from '@arcjet/nest';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PassportModule } from '@nestjs/passport';

@Module({
    imports: [
        PassportModule,
        TypeOrmModule.forFeature([User]),

        ArcjetModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const key = configService.get<string>('arcjet.key');

                if (!key) {
                    throw new Error('ARCJET_KEY is missing');
                }

                console.log(
                    'Arcjet enabled in AuthModule with mode:',
                    configService.get('arcjet.mode'),
                );

                return {
                    key,
                    rules: [
                        // Attack protection
                        shield({
                            mode: configService.get<'LIVE' | 'DRY_RUN'>('arcjet.mode'),
                        }),

                        // Rate limiting
                        tokenBucket({
                            mode: 'LIVE',
                            refillRate: 5,
                            interval: 10,
                            capacity: 10,
                        }),

                        // Bot detection
                        detectBot({
                            mode: 'LIVE',
                            allow: ['CATEGORY:SEARCH_ENGINE'],
                        }),

                        // Abuse filtering
                        filter({
                            deny: [
                                'ip.src.vpn or ip.src.tor or lower(http.request.headers["user-agent"]) matches "curl" or len(http.request.headers["user-agent"]) eq 0',
                            ],
                            mode: 'LIVE',
                        }),

                        // Sensitive data protection
                        sensitiveInfo({
                            mode: 'LIVE',
                            deny: ['EMAIL', 'CREDIT_CARD', 'SSN'],
                        }),
                    ],
                };
            },
        }),
    ],

    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    exports: [AuthService],
})
export class AuthModule { }
