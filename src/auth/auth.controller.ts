import {
    Body,
    Controller,
    HttpException,
    HttpStatus,
    Inject,
    Post,
    Req,
} from '@nestjs/common';

import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';

import { ARCJET, protectSignup } from '@arcjet/nest';
import type { ArcjetNest } from '@arcjet/nest';
import { isMissingUserAgent, isSpoofedBot } from '@arcjet/inspect';
import type { Request } from 'express';

import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,

        @Inject(ARCJET)
        private readonly arcjet: ArcjetNest,
    ) { }

    //signup user with Arcjet protection
    @ApiOperation({
        summary: 'Register a new user with name, email, and password',
        description:
            'Creates a new account with Arcjet bot protection, email validation, and rate limiting',
    })
    @ApiBody({
        type: SignupDto,
        required: true,
    })
    @ApiResponse({
        status: 201,
        description: 'Account created successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid email or bad request',
    })
    @ApiResponse({
        status: 403,
        description: 'Bot detected or forbidden',
    })
    @ApiResponse({
        status: 429,
        description: 'Too many signup attempts',
    })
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

    //login user
    @ApiOperation({
        summary: 'Login user with email and password',
        description: 'Authenticates user and returns JWT access token',
    })
    @ApiBody({
        type: LoginDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Login successful',
    })
    @ApiResponse({
        status: 401,
        description: 'Invalid credentials',
    })
    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }
}
