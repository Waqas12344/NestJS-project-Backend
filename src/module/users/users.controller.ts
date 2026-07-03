import { Controller, Get } from '@nestjs/common';

@Controller('users')
export class UsersController {
  @Get('me')
  async getProfile() {
    return { message: 'Protected endpoint - authentication to be implemented' };
  }

  @Get('public')
  async getPublic() {
    return { message: 'This is a public route' };
  }
}
