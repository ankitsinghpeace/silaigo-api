import { Logger } from '@nestjs/common';

const https = require('https');

const logger = new Logger('WhatsAppService');

const MASKED_TO = (to) =>
  Array.isArray(to) ? to.map((n) => `${String(n).slice(0, 4)}****`) : `${String(to).slice(0, 4)}****`;

export function sendWhatsAppMessage(message, to) {
  return new Promise((resolve, reject) => {
    const authkey =
      process.env.MSG91_AUTHKEY || '454178AvwWdVMqxRY684267c0P1';

    if (!authkey) {
      logger.error('MSG91_AUTHKEY is not configured');
      return reject(new Error('MSG91 authkey not configured'));
    }

    const recipients = Array.isArray(to) ? to : [to];

    const data = JSON.stringify({
      integrated_number: '919599916611',
      content_type: 'template',
      payload: {
        messaging_product: 'whatsapp',
        type: 'template',
        template: {
          name: 'auth1',
          language: {
            code: 'en_US',
            policy: 'deterministic',
          },
          namespace: 'ee6cd1c3_b008_43b7_b8e2_2ea07faba725',
          to_and_components: [
            {
              to: recipients,
              components: {
                body_1: {
                  type: 'text',
                  value: message,
                },
                button_1: {
                  subtype: 'url',
                  type: 'text',
                  value: message,
                },
              },
            },
          ],
        },
      },
    });

    logger.log(
      `Sending WhatsApp OTP to ${MASKED_TO(to)} via MSG91 (template: auth1)`,
    );

    const options = {
      hostname: 'control.msg91.com',
      port: 443,
      path: '/api/v5/whatsapp/whatsapp-outbound-message/bulk/',
      method: 'POST',
      headers: {
        authkey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    };

    const req = https.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        logger.log(
          `MSG91 responded with HTTP ${res.statusCode}: ${responseData}`,
        );

        let json: any = null;
        try {
          json = JSON.parse(responseData);
        } catch {
          // non-JSON response, handled below via statusCode
        }

        const apiStatus = String(
          json?.status ?? json?.type ?? '',
        ).toLowerCase();
        const httpOk = res.statusCode >= 200 && res.statusCode < 300;
        const apiOk = apiStatus !== 'fail' && apiStatus !== 'error';

        if (httpOk && apiOk) {
          logger.log(`WhatsApp OTP sent successfully to ${MASKED_TO(to)}`);
          resolve(true);
        } else {
          logger.error(
            `MSG91 send failed for ${MASKED_TO(to)} | http=${res.statusCode} apiStatus=${apiStatus || 'unknown'} body=${responseData}`,
          );
          reject(
            new Error(
              `MSG91 send failed: http=${res.statusCode} status=${apiStatus || responseData}`,
            ),
          );
        }
      });
    });

    req.on('error', (e) => {
      logger.error(`MSG91 request error for ${MASKED_TO(to)}: ${e.message}`);
      reject(e);
    });

    req.setTimeout(15000, () => {
      logger.error(`MSG91 request timed out for ${MASKED_TO(to)}`);
      req.destroy(new Error('MSG91 request timed out'));
    });

    req.write(data);
    req.end();
  });
}
