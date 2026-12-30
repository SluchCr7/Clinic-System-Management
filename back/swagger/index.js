"use strict";

const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Clinic Management API",
      version: "1.0.0",
      description: `
## Overview
REST API for the **Clinic Management System** — a multi-role, clinic-scoped platform
covering patient management, appointments, visits, prescriptions, billing, lab orders,
medical attachments, notifications, and administrative dashboards.

## Authentication
All protected routes require a valid JWT **access token** supplied either as:
- An **HttpOnly cookie** named \`accessToken\` (set automatically on login), or
- An **Authorization: Bearer \<token\>** header.

Use \`POST /api/auth/login\` to authenticate and \`POST /api/auth/refresh\` to renew
an expired access token using the long-lived \`refreshToken\` cookie.

## Roles & Permissions
| Role | Description |
|------|-------------|
| **admin** | Full system access; manages users, clinic settings, reports |
| **doctor** | Clinical operations; visits, prescriptions, lab orders, schedules |
| **receptionist** | Front-desk operations; patients, appointments, invoices, payments |

Each endpoint documents the minimum required role(s) in its description.

## Pagination
List endpoints return a consistent envelope:
\`\`\`json
{
  "success": true,
  "data": [...],
  "pagination": { "total": 100, "page": 1, "limit": 10, "totalPages": 10 }
}
\`\`\`
Common query params: \`page\`, \`limit\`, \`sortBy\`, \`sortOrder\`, \`search\`, \`startDate\`, \`endDate\`.

## Error Format
\`\`\`json
{ "success": false, "message": "Human-readable error", "code": "ERROR_CODE" }
\`\`\`
      `,
      contact: {
        name: "Clinic Management Team",
      },
      license: {
        name: "MIT",
      },
    },
    servers: [
      {
        url: "/",
        description: "Current API server",
      },
    ],
    tags: [
      { name: "Auth",               description: "Authentication — login, logout, refresh, password" },
      { name: "Users",              description: "User management (admin)" },
      { name: "Patients",           description: "Patient records" },
      { name: "Doctors",            description: "Doctor profiles and availability" },
      { name: "Clinic",             description: "Clinic settings and working hours" },
      { name: "Doctor Assignments", description: "Doctor–receptionist assignments" },
      { name: "Schedules",          description: "Doctor weekly schedule" },
      { name: "Appointments",       description: "Appointment lifecycle" },
      { name: "Visits",             description: "Clinical visit records" },
      { name: "Prescriptions",      description: "Prescriptions (doctor-issued)" },
      { name: "Medical Services",   description: "Service catalogue" },
      { name: "Performed Services", description: "Services rendered during a visit" },
      { name: "Invoices",           description: "Invoice generation and billing" },
      { name: "Payments",           description: "Payment records" },
      { name: "Payment Methods",    description: "Configurable payment methods" },
      { name: "Lab Orders",         description: "Lab / radiology orders" },
      { name: "Medical Attachments",description: "Patient file attachments" },
      { name: "Notifications",      description: "In-app notifications and reminders" },
      { name: "Audit Logs",         description: "System audit trail (admin)" },
      { name: "Dashboard",          description: "Analytics and reports (admin)" },
      { name: "Search",             description: "Global cross-entity search" },
    ],
  },
  // Scan these files for JSDoc @openapi annotations
  apis: [
    path.join(__dirname, "components", "*.js").replace(/\\/g, "/"),
    path.join(__dirname, "paths", "*.js").replace(/\\/g, "/"),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
