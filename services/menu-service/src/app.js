const express = require("express");
const { measureRequests, metricsHandler } = require("./metrics");
const { health, ready } = require("./health");
const { notFound, errorHandler } = require("./errors");

const app = express();
app.use(express.json());
app.use(measureRequests);

app.get("/health", health);
app.get("/ready", ready);
app.get("/metrics", metricsHandler);

app.use("/api/categories", require("./categoryRoutes"));
app.use("/api/menu", require("./menuRoutes"));
app.use("/internal/menu", require("./internalRoutes"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
