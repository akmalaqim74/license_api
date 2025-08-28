import { app, logger } from "@/server";
import { startAnalyticsScheduler } from "@/schedulers/analytics-scheduler";

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';

const server = app.listen(PORT, HOST, () => {
  console.log(`Server starting on ${HOST}:${PORT}`);
  // Start the analytics scheduler after server is running
  startAnalyticsScheduler();
});

const onCloseSignal = () => {
  logger.info("sigint received, shutting down");
  server.close(() => {
    logger.info("server closed");
    process.exit();
  });
  setTimeout(() => process.exit(1), 100000).unref();
};

process.on("SIGINT", onCloseSignal);
process.on("SIGTERM", onCloseSignal);
