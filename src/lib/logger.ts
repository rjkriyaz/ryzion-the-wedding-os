export type LogCategory = "auth" | "api" | "db" | "storage" | "error" | "audit";

export interface LogEntry {
  timestamp: string;
  category: LogCategory;
  message: string;
  meta?: any;
}

class CentralizedLogger {
  private formatLog(category: LogCategory, message: string, meta?: any): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      category,
      message,
      meta: meta ? this.sanitizeMeta(meta) : undefined,
    };
  }

  private sanitizeMeta(meta: any): any {
    try {
      const serialized = JSON.parse(JSON.stringify(meta));
      const sensitiveKeys = ["password", "token", "secret", "accessKey", "secretKey", "authHeader", "authorization"];
      
      const sanitize = (obj: any) => {
        if (typeof obj !== "object" || obj === null) return;
        for (const key in obj) {
          if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
            obj[key] = "[REDACTED]";
          } else if (typeof obj[key] === "object") {
            sanitize(obj[key]);
          }
        }
      };
      
      sanitize(serialized);
      return serialized;
    } catch {
      return "[Unserializable Metadata]";
    }
  }

  private logToConsole(entry: LogEntry) {
    const formatted = `[${entry.timestamp}] [${entry.category.toUpperCase()}] ${entry.message}`;
    if (entry.category === "error") {
      console.error(formatted, entry.meta ? JSON.stringify(entry.meta, null, 2) : "");
    } else if (entry.category === "audit") {
      console.warn(formatted, entry.meta ? JSON.stringify(entry.meta, null, 2) : "");
    } else {
      console.log(formatted, entry.meta ? JSON.stringify(entry.meta, null, 2) : "");
    }
  }

  log(category: LogCategory, message: string, meta?: any) {
    const entry = this.formatLog(category, message, meta);
    this.logToConsole(entry);
    // In production, send to external monitoring like Datadog/Axiom here.
  }

  auth(message: string, meta?: any) {
    this.log("auth", message, meta);
  }

  api(message: string, meta?: any) {
    this.log("api", message, meta);
  }

  db(message: string, meta?: any) {
    this.log("db", message, meta);
  }

  storage(message: string, meta?: any) {
    this.log("storage", message, meta);
  }

  error(message: string, error?: any, meta?: any) {
    const errorDetails = error instanceof Error 
      ? { name: error.name, message: error.message, stack: error.stack }
      : error;
    this.log("error", message, { ...meta, error: errorDetails });
  }

  audit(message: string, meta?: any) {
    this.log("audit", message, meta);
  }
}

export const logger = new CentralizedLogger();
export default logger;
