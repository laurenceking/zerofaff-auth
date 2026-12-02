const mockQuery = jest.fn();
const mockOn = jest.fn();

jest.mock("pg", () => ({
  Pool: jest.fn(() => ({ query: mockQuery, on: mockOn }))
}));

const { Pool } = require("pg");
const logger = require("../logger");
const db = require("../db");

jest.mock("../logger");

describe("db", () => {
  const loggerSpy = jest.spyOn(logger, "error");

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("will return a promise from asyncQuery and create the pool once", () => {
    const promise = db.asyncQuery("foo", ["bar"], false);
    expect(Pool).toHaveBeenCalledTimes(1);
    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(promise.constructor.name).toBe("Promise");
  });

  it("will not recreate the pool as it has already been created", async () => {
    await db.asyncQuery("foo", ["bar"], false);
    expect(Pool).toHaveBeenCalledTimes(0);
  });

  it("will call query with the passed in query and vars", async () => {
    await db.asyncQuery("foo", ["bar"], false);
    expect(Pool).toHaveBeenCalledTimes(0);
    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(mockQuery).toHaveBeenCalledWith("foo", ["bar"]);
  });

  it("will reject the promise if the query rejects", async () => {
    const error = new Error("Unexpected error");
    mockQuery.mockRejectedValueOnce(error);

    await expect(db.asyncQuery("foo", ["bar"], false)).rejects.toBe(error);
    expect(loggerSpy).toHaveBeenCalledTimes(1);
    expect(loggerSpy).toHaveBeenCalledWith(error);
  });

  it("will resolve the promise if the query succeeds", async () => {
    const result = { rows: [{ id: 1 }] };
    mockQuery.mockResolvedValueOnce(result);

    const response = await db.asyncQuery("foo", ["bar"], false);
    expect(response).toBe(result);
    expect(loggerSpy).toHaveBeenCalledTimes(0);
  });

  it("will not call console.log if debug is false", async () => {
    const consoleSpy = jest.spyOn(console, "log");

    await db.asyncQuery("foo", ["bar"], false);
    expect(consoleSpy).toHaveBeenCalledTimes(0);
  });

  it("will call console.log if debug is true", async () => {
    const consoleSpy = jest.spyOn(console, "log");
    consoleSpy.mockImplementationOnce(() => {});

    await db.asyncQuery("foo", ["bar"], true);
    expect(consoleSpy).toHaveBeenCalledTimes(1);
    expect(consoleSpy).toHaveBeenCalledWith("foo", ["bar"]);
  });
});
