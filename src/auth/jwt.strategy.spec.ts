import { JwtStrategy } from './jwt.strategy';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from 'jsonwebtoken';

describe('JwtStrategy', () => {
  let jwtStrategy: JwtStrategy;
  let configService: ConfigService;

  beforeEach(() => {
    configService = {
      get: jest.fn()
    } as unknown as ConfigService;

    (configService.get as jest.Mock).mockImplementation((key: string) => {
      if (key === 'SECRET_KEY') {
        return 'my-secret-key';
      }
      return null;
    });

    jwtStrategy = new JwtStrategy(configService);
  });

  it('should be defined', () => {
    expect(jwtStrategy).toBeDefined();
  });

  it('should throw error if SECRET_KEY is not defined', () => {
    (configService.get as jest.Mock).mockReturnValueOnce(null);

    expect(() => new JwtStrategy(configService)).toThrow('SECRET_KEY não está definida');
  });

  it('should call configService.get with SECRET_KEY', () => {
    expect(configService.get).toHaveBeenCalledWith('SECRET_KEY');
  });

  describe('validate', () => {
    it('should return user info from payload', async () => {
      const payload: JwtPayload & {
        userId: string;
        email: string;
        role: string;
        corporationId: string;
      } = {
        userId: '123',
        email: 'test@example.com',
        role: 'admin',
        corporationId: 'corp-1',
      };

      const result = await jwtStrategy.validate(payload);

      expect(result).toEqual({
        userId: '123',
        email: 'test@example.com',
        role: 'admin',
        corporationId: 'corp-1',
      });
    });
  });
});
