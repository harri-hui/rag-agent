import { Module } from '@nestjs/common';
import { LoggerModule as Logger } from 'nestjs-pino';
import pino from 'pino';

const isLocal = process.env.APP_ENV === 'local';

@Module({
  imports: [
    Logger.forRoot({
      pinoHttp: {
        timestamp: pino.stdTimeFunctions.isoTime,
        transport: isLocal
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                singleLine: true,
                translateTime: "UTC:yyyy-mm-dd'T'HH:MM:ss.l'Z'",
                ignore: 'pid,hostname',
              },
            }
          : undefined,
      },
    }),
  ],
})
export class LoggerModule {}
