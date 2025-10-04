import request from "supertest"
import appFactory from "./test-server.js"

let app

beforeAll(async () => {
  app = await appFactory()
})

describe("Auth", () => {
  test("login with seeded admin", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "admin@acme.local",
      password: "admin123",
    })
    expect(res.statusCode).toBe(200)
    expect(res.body.token).toBeTruthy()
  })
})
