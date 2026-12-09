const logger = require("../helpers/logger");
const { asyncQuery, userSql } = require("../helpers/db");
const jwt = require("../helpers/jwt");

module.exports = {
  user: async ({ token }) => {
    if (token) {
      try {
        const { data } = jwt.verifyToken(token);
        const result = await asyncQuery(userSql.selectById, [data.id]);
        if (result.length === 0) {
          throw new Error();
        }
        return { success: true, data: result[0] };
      } catch (error) {
        return {
          success: false,
          status: error.name === "TokenExpiredError" ? 400 : 500,
          expired: error.name === "TokenExpiredError",
          message: "Invalid token"
        };
      }
    }
    return { success: false, status: 400, message: "Token is required" };
  }
};
