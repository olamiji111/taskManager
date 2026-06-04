import {
    Body,
    Controller,
    HttpException,
    HttpStatus,
    Inject,
    Post,
    Req,
} from '@nestjs/common';

import { ARCJET, protectSignup } from '@arcjet/nest';
import type { ArcjetNest } from '@arcjet/nest';
import { isMissingUserAgent, isSpoofedBot } from '@arcjet/inspect';
import type { Request } from 'express';

import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,

        @Inject(ARCJET)
        private readonly arcjet: ArcjetNest,
    ) { }

    //signup
    @Post('signup')
    async signup(@Req() req: Request, @Body() signupDto: SignupDto) {
        const decision = await this.arcjet
            .withRule(
                protectSignup({
                    email: {
                        mode: 'LIVE',
                        deny: ['DISPOSABLE', 'INVALID', 'NO_MX_RECORDS'],
                    },

                    bots: {
                        mode: 'LIVE',
                        allow: [],
                    },

                    rateLimit: {
                        mode: 'LIVE',
                        interval: '2m',
                        max: 5,
                    },
                }),
            )
            .protect(req, {
                email: signupDto.email,
            });

        if (decision.isDenied()) {
            if (decision.reason.isBot()) {
                throw new HttpException('No bots allowed', HttpStatus.FORBIDDEN);
            }

            if (decision.reason.isRateLimit()) {
                throw new HttpException(
                    'Too many requests',
                    HttpStatus.TOO_MANY_REQUESTS,
                );
            }

            if (decision.reason.isEmail()) {
                throw new HttpException('Invalid email', HttpStatus.BAD_REQUEST);
            }

            throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
        }

        if (decision.results.some(isMissingUserAgent)) {
            throw new HttpException('Bad request', HttpStatus.BAD_REQUEST);
        }

        if (decision.results.some(isSpoofedBot)) {
            throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
        }

        return this.authService.signup(signupDto);
    }

    //login
    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }
}
