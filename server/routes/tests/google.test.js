const db = require("../../helpers/db");
const jwt = require("../../helpers/jwt");
const logger = require("../../helpers/logger");
const config = require("../../../config");

const google = require("../google");

jest.mock("../../helpers/db");
jest.mock("../../helpers/jwt");
jest.mock("../../helpers/logger");

describe("Google auth", () => {
  const dbSpy = jest.spyOn(db, "asyncQuery");
  const jwtSpy = jest.spyOn(jwt, "getToken");
  const loggerSpy = jest.spyOn(logger, "info");
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.resetAllMocks();
    config.google = { clientId: "google-client-id" };
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("returns 400 when credential is missing", async () => {
    const response = await google({});
    expect(response.success).toBe(false);
    expect(response.status).toBe(400);
  });

  it("returns 501 when google is not configured", async () => {
    config.google = { clientId: "" };
    const response = await google({ credential: "abc" });
    expect(response.success).toBe(false);
    expect(response.status).toBe(501);
  });

  it("creates a new user for a verified google account", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        aud: "google-client-id",
        sub: "google-sub-1",
        email: "Person@Example.com",
        email_verified: true,
        picture: "https://img.example/avatar.png"
      })
    });

    // selectByGoogleId (none), selectNoPassword for email (none), selectNoPassword for username check (none), insertGoogle, selectByGoogleId (created), loginSuccess
    dbSpy
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ id: 42 }] })
      .mockResolvedValueOnce({
        rows: [{ sub: 42, name: "person", admin: false, active: true, google_id: "google-sub-1" }]
      })
      .mockResolvedValueOnce({ rowCount: 1 });
    jwtSpy.mockReturnValueOnce("signed-token");

    const response = await google({ credential: "good-credential" });

    expect(response.success).toBe(true);
    expect(response.token).toBe("signed-token");
    expect(response.username).toBe("person");
    expect(dbSpy).toHaveBeenCalledWith(db.userSql.insertGoogle, [
      "person",
      "person@example.com",
      "google-sub-1",
      "https://img.example/avatar.png"
    ]);
    expect(loggerSpy).toHaveBeenCalled();
  });

  it("links an existing email account", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        aud: "google-client-id",
        sub: "google-sub-2",
        email: "existing@example.com",
        email_verified: "true"
      })
    });

    dbSpy
      .mockResolvedValueOnce({ rows: [] }) // selectByGoogleId
      .mockResolvedValueOnce({ rows: [{ id: 7, username: "existing", email: "existing@example.com" }] }) // selectNoPassword by email
      .mockResolvedValueOnce({ rowCount: 1 }) // linkGoogle
      .mockResolvedValueOnce({
        rows: [{ sub: 7, name: "existing", admin: false, active: true, google_id: "google-sub-2" }]
      }) // selectByGoogleId after link
      .mockResolvedValueOnce({ rowCount: 1 }); // loginSuccess
    jwtSpy.mockReturnValueOnce("signed-token-2");

    const response = await google({ credential: "good-credential" });

    expect(response.success).toBe(true);
    expect(dbSpy).toHaveBeenCalledWith(db.userSql.linkGoogle, [
      "google-sub-2",
      null,
      7
    ]);
  });

  it("rejects an invalid google token", async () => {
    global.fetch.mockResolvedValueOnce({ ok: false });
    const response = await google({ credential: "bad" });
    expect(response.success).toBe(false);
    expect(response.status).toBe(401);
  });
});
