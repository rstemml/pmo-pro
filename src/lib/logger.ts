/**
 * Structured logging utility for PMO Pro
 * Supports both development and production environments
 */

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

interface LogContext {
  userId?: string;
  requestId?: string;
  [key: string]: any;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';

  private formatMessage(level: LogLevel, message: string, context?: LogContext) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...context,
    };

    if (this.isDevelopment) {
      // Pretty print for development
      return `[${timestamp}] ${level.toUpperCase()}: ${message}${
        context ? `\n${JSON.stringify(context, null, 2)}` : ''
      }`;
    }

    // Structured JSON for production (Azure Application Insights)
    return JSON.stringify(logEntry);
  }

  debug(message: string, context?: LogContext) {
    if (this.isDevelopment) {
      console.debug(this.formatMessage(LogLevel.DEBUG, message, context));
    }
  }

  info(message: string, context?: LogContext) {
    console.info(this.formatMessage(LogLevel.INFO, message, context));
  }

  warn(message: string, context?: LogContext) {
    console.warn(this.formatMessage(LogLevel.WARN, message, context));
  }

  error(message: string, error?: Error, context?: LogContext) {
    const errorContext = {
      ...context,
      error: error
        ? {
            message: error.message,
            stack: error.stack,
            name: error.name,
          }
        : undefined,
    };

    console.error(this.formatMessage(LogLevel.ERROR, message, errorContext));

    // Send to Application Insights if configured
    if (process.env.APPINSIGHTS_INSTRUMENTATIONKEY) {
      // Application Insights will automatically pick up console.error
      // You can also use the SDK directly for more control
    }
  }

  // Performance logging
  measure(label: string, fn: () => Promise<any>) {
    return async (...args: any[]) => {
      const start = Date.now();
      try {
        const result = await fn.apply(this, args);
        const duration = Date.now() - start;

        this.info(`Performance: ${label}`, {
          duration,
          durationMs: `${duration}ms`,
        });

        return result;
      } catch (error) {
        const duration = Date.now() - start;
        this.error(`Performance: ${label} (failed)`, error as Error, {
          duration,
          durationMs: `${duration}ms`,
        });
        throw error;
      }
    };
  }
}

export const logger = new Logger();
