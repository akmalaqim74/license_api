import { app, logger } from "@/server";
import { startAnalyticsScheduler } from "@/schedulers/analytics-scheduler";
import { startUmaiScheduler } from "@/schedulers/umai-scheduler";

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';

const server = app.listen(PORT, HOST, () => {
  startAnalyticsScheduler();
  startUmaiScheduler();
  logger.info(`Server listening at http://${HOST}:${PORT}`);
  logger.info(`UMAI Dashboard: http://${HOST}:${PORT}/umai`);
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
