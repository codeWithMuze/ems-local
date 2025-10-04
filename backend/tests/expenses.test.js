import request from "supertest"
import appFactory from "./test-server.js"

let app
let token

beforeAll(async () => {
  app = await appFactory()
  const login = await request(app).post("/auth/login").send({
    email: "admin@acme.local",
    password: "admin123",
  })
  token = login.body.token
})

test("submit expense without file", async () => {
  const res = await request(app)
    .post("/expenses")
    .set("Authorization", `Bearer ${token}`)
    .field(
      "data",
      JSON.stringify({
        amount_original: 120.5,
        currency_original: "USD",
        category: "Travel",
        description: "Flight",
        date: "2025-10-01",
      }),
    )
  expect(res.statusCode).toBe(200)
  expect(res.body.id).toBeTruthy()
})
