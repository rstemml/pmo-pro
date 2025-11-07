/**
 * Application monitoring and telemetry
 * Integrates with Azure Application Insights
 */

import { logger } from './logger';

interface MetricData {
  name: string;
  value: number;
  properties?: Record<string, string>;
}

interface EventData {
  name: string;
  properties?: Record<string, string>;
}

class Monitoring {
  private isEnabled: boolean;

  constructor() {
    this.isEnabled = !!process.env.APPINSIGHTS_INSTRUMENTATIONKEY;

    if (this.isEnabled) {
      logger.info('Application Insights monitoring enabled');
    } else {
      logger.warn('Application Insights not configured - monitoring disabled');
    }
  }

  /**
   * Track a custom metric
   */
  trackMetric(data: MetricData) {
    if (!this.isEnabled) return;

    logger.info(`Metric: ${data.name}`, {
      value: data.value,
      ...data.properties,
    });

    // In production, this would send to Application Insights
    // The SDK automatically collects many metrics
  }

  /**
   * Track a custom event
   */
  trackEvent(data: EventData) {
    if (!this.isEnabled) return;

    logger.info(`Event: ${data.name}`, data.properties);
  }

  /**
   * Track API request metrics
   */
  trackRequest(data: {
    name: string;
    url: string;
    duration: number;
    responseCode: number;
    success: boolean;
  }) {
    this.trackMetric({
      name: 'api_request_duration',
      value: data.duration,
      properties: {
        endpoint: data.name,
        url: data.url,
        responseCode: String(data.responseCode),
        success: String(data.success),
      },
    });
  }

  /**
   * Track business metrics
   */
  trackBusinessMetric(metric: {
    leadCreated?: boolean;
    projectCreated?: boolean;
    leadConverted?: boolean;
    sprintCompleted?: boolean;
    taskCompleted?: boolean;
  }) {
    Object.entries(metric).forEach(([key, value]) => {
      if (value) {
        this.trackEvent({
          name: key,
          properties: {
            timestamp: new Date().toISOString(),
          },
        });
      }
    });
  }
}

export const monitoring = new Monitoring();

// Convenience functions
export const trackLeadCreated = () =>
  monitoring.trackBusinessMetric({ leadCreated: true });

export const trackProjectCreated = () =>
  monitoring.trackBusinessMetric({ projectCreated: true });

export const trackLeadConverted = () =>
  monitoring.trackBusinessMetric({ leadConverted: true });

export const trackSprintCompleted = () =>
  monitoring.trackBusinessMetric({ sprintCompleted: true });

export const trackTaskCompleted = () =>
  monitoring.trackBusinessMetric({ taskCompleted: true });
