const request = require("supertest");
const app = require("../index");

describe("Swagger API documentation", () => {
  it("serves the customized Swagger UI", async () => {
    const response = await request(app).get("/api-docs/");

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toMatch(/text\/html/);
    expect(response.text).toContain("Clinic Management API");
  });

  it("serves a populated OpenAPI document using the current server origin", async () => {
    const response = await request(app).get("/api-docs.json");

    expect(response.statusCode).toBe(200);
    expect(response.body.paths).toHaveProperty("/api/auth/login");
    expect(response.body.paths).toHaveProperty("/api/search");
    expect(response.body.servers[0].url).toBe("/");
  });
});
