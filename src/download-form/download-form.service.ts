import { Injectable } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';
import { PDFDocument } from 'pdf-lib';
import { v4 as uuidv4 } from 'uuid';
// import { MailerService } from '@nestjs-modules/mailer';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DownloadFormService {
  private transporter: nodemailer.Transporter;
  constructor(
    // private readonly mailerService: MailerService,
    private readonly configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
    });
  }
  //mailer ka code
  // async captureMultipageForm(
  //   url: string,
  //   userEmail: string,
  // ): Promise<{ fullPdf: string; id: string; message: string }> {
  //mailer ka code

  async captureMultipageForm(url: string, userEmail: string) {
    const autoId = uuidv4();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const browser = await puppeteer.launch({ headless: true });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const page = await browser.newPage();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const mergedPdf = await PDFDocument.create();
    let finalData: any[] = [];

    try {
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 50000 });

      const storageDir = path.join(process.cwd(), 'stored_forms_react', autoId);
      if (!fs.existsSync(storageDir))
        fs.mkdirSync(storageDir, { recursive: true });

      let hasNext = true;
      let pageCount = 1;

      while (hasNext) {
        const pageData = await this.extractPageData(page);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        finalData = [...finalData, ...pageData];
        const pdfBytes = await page.pdf({
          format: 'A4',
          printBackground: true,
        });
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const copiedPages = await mergedPdf.copyPages(
          pdfDoc,
          pdfDoc.getPageIndices(),
        );
        copiedPages.forEach((p) => mergedPdf.addPage(p));
        const nextButtonHandle = await page.evaluateHandle(() => {
          const buttons = Array.from(
            document.querySelectorAll('button, .next, .btn-next'),
          );
          return buttons.find(
            (btn) =>
              (btn.textContent?.trim().toLowerCase().includes('next') ||
                btn.classList.contains('next')) &&
              (btn as HTMLElement).offsetParent !== null &&
              !btn.hasAttribute('disabled'),
          );
        });

        const nextBtn = nextButtonHandle.asElement();

        if (nextBtn) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          await page.evaluate((el: any) => el.click(), nextBtn);
          await new Promise((r) => setTimeout(r, 3000));
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          pageCount++;
        } else {
          hasNext = false;
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call
        await nextButtonHandle.dispose();
      }

      // Save PDF & JSON
      // const pdfPath = path.join(storageDir, 'complete_report.pdf');
      // const jsonPath = path.join(storageDir, 'data.json');

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment

      //form dir me save ho raha tha
      // fs.writeFileSync(pdfPath, Buffer.from(finalPdfBytes));
      // fs.writeFileSync(jsonPath, JSON.stringify(finalData, null, 2));
      // await browser.close();
      // return { fullPdf: pdfPath, id: autoId };

      //mailer ka code
      // await this.mailerService.sendMail({
      //   to: userEmail,
      //   subject: 'Generated Form Report',
      //   text: 'Please find the attached PDF report.',
      //   attachments: [
      //     {
      //       filename: 'complete_report.pdf',
      //       content: Buffer.from(finalPdfBytes),
      //     },
      //   ],
      // });
      // await browser.close();
      // return {
      //   fullPdf: 'complete_report.pdf',
      //   id: autoId,
      //   message: 'Mail sent successfully!',
      // };
      //mailer ka code

      const finalPdfBytes = await mergedPdf.save();
      // 2. Nodemailer se mail bhejna
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const info = await this.transporter.sendMail({
        from: '"My App" <no-reply@example.com>',
        to: userEmail,
        subject: 'Form Report via Nodemailer',
        text: 'Hello, please find the attachment.',
        attachments: [
          {
            filename: 'report.pdf',
            content: Buffer.from(finalPdfBytes),
          },
        ],
      });

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      console.log('Message sent: %s', info.messageId);
      return { message: 'Mail sent successfully via Nodemailer!', id: autoId };
    } catch (e) {
      await browser.close();
      throw e;
    }
  }

  private async extractPageData(page: puppeteer.Page) {
    return await page.evaluate(() => {
      const elements = Array.from(
        document.querySelectorAll('input, textarea, select'),
      );
      return elements.map((el: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        let label =
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          el.placeholder ||
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          el.name ||
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          el.previousElementSibling?.textContent?.trim() ||
          'Field';
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        const id = el.id;
        const labelTag = id
          ? document.querySelector(`label[for="${id}"]`)
          : null;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        if (labelTag) label = labelTag.textContent?.trim() || label;

        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        let val = el.value;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (el.type === 'checkbox' || el.type === 'radio') {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          val = el.checked
            ? // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
              (el.nextElementSibling as HTMLElement)?.textContent?.trim() ||
              'Yes'
            : 'No';
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        return { field: label.replace(':', ''), value: val };
      });
    });
  }
}
