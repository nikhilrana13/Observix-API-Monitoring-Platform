import axios from "axios";



const OBSERVIX_API_URL = process.env.NODE_ENV === "production" ? "https://observix-api-monitoring-platform-backend.onrender.com/api/monitor" : "http://localhost:4000/api/monitor";


export const observixMiddleware = (apiKey) => {
  return (req, res, next) => {
    // skip unwanted requests
     if (
      req.originalUrl.startsWith("/favicon.ico") ||
      req.method === "OPTIONS" ||
      req.method === "HEAD"
    ) {
      return next();
    }
    const startTime = Date.now();
    res.on("finish", async () => {
      const responseTime = Date.now() - startTime;
      const logData = {
        apiKey: apiKey,
        endpoint: req.originalUrl,
        method: req.method,
        statusCode: res.statusCode,
        responseTime: responseTime,
        ip: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers["user-agent"],
        timestamp: new Date(),
      };
      try {
        await axios.post(OBSERVIX_API_URL, logData, {
          timeout: 10000,
        });
      } catch (error) {
        console.error("Observix monitoring failed:", error.message);
        console.error({
          message: error.message,
          code: error.code,
          status: error.response?.status,
          data: error.response?.data,
        });
      }
    });
    next()
  };
};
