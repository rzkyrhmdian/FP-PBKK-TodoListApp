import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { handlePrismaError } from '../common/prisma-error.handler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtPayloadDto } from './dto/jwt-payload.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrasi akun pengguna baru' })
  @ApiResponse({ status: 201, description: 'Akun berhasil dibuat beserta JWT token' })
  @ApiResponse({ status: 409, description: 'Username atau email sudah terdaftar' })
  async register(@Body() registerDto: RegisterDto) {
    try {
      return await this.authService.register(registerDto);
    } catch (error) {
      handlePrismaError(error, 'register user');
    }
  }

  @Post('login')
  @ApiOperation({ summary: 'Login dengan username dan password' })
  @ApiResponse({ status: 201, description: 'Login berhasil, mengembalikan access & refresh token' })
  @ApiResponse({ status: 401, description: 'Kredensial tidak valid' })
  async login(@Body() loginDto: LoginDto) {
    try {
      return await this.authService.login(loginDto);
    } catch (error) {
      handlePrismaError(error, 'login user');
    }
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Perbarui access token dengan refresh token rotation' })
  @ApiResponse({ status: 201, description: 'Token baru berhasil diterbitkan' })
  @ApiResponse({ status: 401, description: 'Refresh token tidak valid atau kedaluwarsa' })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    try {
      return await this.authService.refreshToken(refreshTokenDto);
    } catch (error) {
      handlePrismaError(error, 'refresh token');
    }
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('logout')
  @ApiOperation({ summary: 'Keluar dari sesi dan mencabut refresh token di server' })
  @ApiResponse({ status: 201, description: 'Logout berhasil' })
  async logout(@Request() req: { user: JwtPayloadDto }) {
    try {
      return await this.authService.logout(req.user.username);
    } catch (error) {
      handlePrismaError(error, 'logout user');
    }
  }
}
