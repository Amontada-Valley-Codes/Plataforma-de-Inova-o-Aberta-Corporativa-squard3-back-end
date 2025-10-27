import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger, ValidationPipe } from "@nestjs/common"

async function bootstrap() {
  
  const logger = new Logger('Bootstrap');
  const API_PORT = process.env.API_PORT ?? 3000;
  const LINK_SERVIDOR = process.env.LINK_SERVIDOR ?? `http://localhost:${API_PORT}`
  const app = await NestFactory.create(AppModule)
  const config = new DocumentBuilder()
  .setTitle('API de Plataforma de Inovação Aberta Corporativa')
  .setDescription(
    'Documentação da API com NestJS + Prisma + Swagger'
  )
  .setVersion('1.0')
  .addBearerAuth({
    type:'http',
    scheme: 'bearer',
    bearerFormat:'JWT',
    name: 'Authorization',
    in: 'header'
  })
  .build()

  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api', app, document)

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true, 
      transform: true, 
    })
  )
  app.enableCors({
    origin: [ process.env.FRONT_END , 'http://localhost:3000' ], 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', 
    credentials: true, 
  });
  await app.listen(API_PORT)
  const BLUE = '\x1b[34m'; // Código para cor azul
  const BRIGHT = '\x1b[1m'; // Código para texto brilhante/negrito
  logger.log(`
    ${BRIGHT}${BLUE}Server is running
    ${BRIGHT}${BLUE}Link to the documentation: ${LINK_SERVIDOR}/api
    `);
}
bootstrap();
