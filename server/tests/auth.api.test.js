import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findOne: vi.fn(),
}));

vi.mock("../src/models/User.js", () => ({
  default: { findOne: mocks.findOne },
}));

const { default: app } = await import("../src/app.js");

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-jwt-secret";
    mocks.findOne.mockReset();
  });

  it("returns a JWT and safe user data for valid credentials", async () => {
    const password = "Password@123";
    const userId = new mongoose.Types.ObjectId();
    const passwordHash = await bcrypt.hash(password, 10);

    mocks.findOne.mockResolvedValue({
      _id: userId,
      name: "Ishika",
      email: "ishika@example.com",
      password: passwordHash,
    });

    const response = await request(app).post("/api/auth/login").send({
      email: "ishika@example.com",
      password,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user).toEqual({
      id: userId.toString(),
      name: "Ishika",
      email: "ishika@example.com",
    });
    expect(jwt.verify(response.body.data.token, process.env.JWT_SECRET)).toMatchObject({
      userId: userId.toString(),
    });
  });
});
