
import request from "supertest";
import { jest, describe, test, expect } from "@jest/globals";

import app from "../app.js";

describe("SkillSwap API Health Check", () => {
  test("GET /api/health should return 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      success: true,
      message: "SkillSwap API is running!",
    });
  });

  test("Unknown routes should return 404", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);

    expect(response.body.success).toBe(false);
  });
});
