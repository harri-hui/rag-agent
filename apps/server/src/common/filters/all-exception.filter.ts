import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

/**
 *
 * 职责：
 * 1. 统一错误响应格式 { statusCode, message, timestamp, path }
 * 2. 打印异常日志，方便调试
 */
@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    // 判断状态码
    const httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // 提取错误消息
    const message = this.extractMessage(exception);

    // 统一响应格式
    const responseBody = {
      statusCode: httpStatus,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // 打印日志
    this.logger.error(
      `${request.method} ${request.url} → ${httpStatus}: ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(httpStatus).json(responseBody);
  }

  private extractMessage(exception: unknown): string {
    if (exception instanceof HttpException) {
      const resp = exception.getResponse();
      // ValidationPipe 校验错误：message 是字符串数组
      if (typeof resp === 'object' && resp !== null && 'message' in resp) {
        const msg = (resp as Record<string, unknown>).message;
        return Array.isArray(msg) ? (msg as string[]).join('; ') : String(msg);
      }
      return exception.message;
    }

    if (exception instanceof Error) {
      return 'Internal Server Error';
      // return exception.message;
    }

    return 'Internal Server Error';
  }
}
