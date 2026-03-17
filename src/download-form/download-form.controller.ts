/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Post, Body, HttpStatus, Res } from '@nestjs/common';
import { DownloadFormService } from './download-form.service';
import express from 'express';

@Controller('forms')
export class PdfController {
  reactPdfService: any;
  constructor(private readonly downloadFormService: DownloadFormService) {}

  @Post('download-form')
  async handleReactForm(
    @Body('link') link: string,
    @Body('email') email: string,
    @Res() res: express.Response,
  ) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const result: any = await this.downloadFormService.captureMultipageForm(
        link,
        email,
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      // res.setHeader('X-Generated-Id', result.id);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      return res.status(HttpStatus.OK).json({
        success: true,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        message: result.message,
      });
      // return res.download(result.fullPdf, result.success, result.message);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'An unknown error occurred';
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).send(message);
    }
  }
}
