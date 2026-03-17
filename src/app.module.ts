import { Module } from '@nestjs/common';
import { DownloadFormModule } from './download-form/download-form.module';

@Module({
  imports: [DownloadFormModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
