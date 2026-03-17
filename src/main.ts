import { NestFactory } from '@nestjs/core';
import { DownloadFormModule } from './download-form/download-form.module';

async function bootstrap() {
  const app = await NestFactory.create(DownloadFormModule);
  await app.listen(process.env.PORT ?? 4000);
  console.log(`Application is running on: http://localhost:${4000}`);
  console.log('🚀 URL par ja raha hu');
}
bootstrap();
