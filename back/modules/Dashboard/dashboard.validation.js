const Joi = require("joi");

const dashboardReportQuerySchema = Joi.object({
  period: Joi.string()
    .valid("today", "week", "month", "year", "custom")
    .default("month"),
  startDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .when("period", {
      is: "custom",
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
  endDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .when("period", {
      is: "custom",
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
}).custom((query, helpers) => {
  if (query.period !== "custom" || !query.startDate || !query.endDate) {
    return query;
  }

  const isCalendarDate = (date) => {
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === date
    );
  };

  if (!isCalendarDate(query.startDate) || !isCalendarDate(query.endDate)) {
    return helpers.error("dashboard.invalidDate");
  }
  if (query.startDate > query.endDate) {
    return helpers.error("dashboard.invalidRange");
  }
  return query;
}).messages({
  "dashboard.invalidDate": "Custom report dates must be valid calendar dates",
  "dashboard.invalidRange": "startDate must be before or equal to endDate",
});

module.exports = {
  dashboardReportQuerySchema,
};
