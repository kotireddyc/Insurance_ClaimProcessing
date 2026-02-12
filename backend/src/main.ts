import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for Angular frontend and browser preview
  app.enableCors({
    origin: [
      'http://localhost:4200', 
      'http://localhost:4201',
      'http://127.0.0.1:56542',
      /^http:\/\/127\.0\.0\.1:\d+$/,  // Allow any port on 127.0.0.1
      /^http:\/\/localhost:\d+$/      // Allow any port on localhost
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Claim Management API')
    .setDescription('Enterprise Claim Management System API Documentation')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
  console.log('🚀 Backend server running on http://localhost:3000');
  console.log('📚 Swagger documentation available at http://localhost:3000/api');
}

bootstrap();
