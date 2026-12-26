import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { RedisService } from 'src/core/redis/redis.service';
import { sendWhatsAppMessage } from 'src/utils/sendSms';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  constructor(private readonly redisService: RedisService) {}
  private EXPIRY_SECONDS = 300; // 5 mins

  private generateOtpCode() {
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    return otp;
  }

  async generateOtp({phone,isMasterLogin=false}:{phone:string,isMasterLogin:boolean}) {
    let code = this.generateOtpCode();
    const otpKey = `otp:${phone}`;

    this.logger.log(
      `Generating OTP for phone=${phone} isMasterLogin=${isMasterLogin}`,
    );

    if(!isMasterLogin){
      try {
        await sendWhatsAppMessage(code, [`91${phone}`]);
        this.logger.log(`OTP dispatched via WhatsApp for phone=${phone}`);
      } catch (error) {
        this.logger.error(
          `Failed to send OTP via WhatsApp for phone=${phone}: ${error.message}`,
        );
        throw new BadGatewayException('Failed to send OTP');
      }
    }else{
      code = process.env.MASTER_OTP!;
      this.logger.warn(`Master login OTP used for phone=${phone}`);
    }
    await this.redisService.set(otpKey, code, this.EXPIRY_SECONDS);
    await this.redisService.set(`otp:sent:${phone}`, '1', 60); // throttle
    this.logger.log(
      `OTP stored in Redis key=${otpKey} ttl=${this.EXPIRY_SECONDS}s`,
    );
    return { code, otpKey };
  }

  async canSendOtp(phone: string) {
    const throttleKey = `otp:sent:${phone}`;
    const exists = await this.redisService.get(throttleKey);
    return !exists;
  }

  async verifyOtp(otpKey: string, inputCode: string) {
    const storedCode = await this.redisService.get(otpKey);

    if(storedCode && storedCode.length > 4){
      const otp = `master_${inputCode}`;
      return await bcrypt.compare(otp, storedCode)
    }

    if (storedCode && storedCode === inputCode) {
      await this.redisService.del(otpKey);
      return true;
    }
    return false;
  }
}
