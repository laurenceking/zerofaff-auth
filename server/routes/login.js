const bcrypt = require("bcrypt");

const logger = require("../helpers/logger");
const { asyncQuery, intToTimestamp, userSql } = require("../helpers/db");
const jwt = require("../helpers/jwt");

module.exports = async ({ username, password }) => {
  if (!username || !password) {
    return {
      success: false,
      status: 400,
      message: "Invalid username/email/password"
    };
  }

  try {
    const result = await asyncQuery(userSql.select, [username, username]);
    let attempts = 0;
    if (result.rows[0]) {
      const user = result.rows[0];
      attempts = user.attempts;
      const timeSinceAttempt = Date.now() - user.last_attempt;
      if (attempts > 5 && timeSinceAttempt < 5000) {
        return {
          attempts,
          status: 401,
          message:
            "Too many attempts, please wait 5 seconds before trying again",
          success: false
        };
      }
      if (!user.active) {
        return {
          activate: true,
          status: 401,
          message: "Account not activated",
          success: false
        };
      }

      if (!user.password) {
        return {
          success: false,
          status: 400,
          message: user.google_id
            ? "This account uses Google sign-in"
            : "Invalid username/email or password"
        };
      }

      const match = await bcrypt.compare(password, user.password);

      if (match) {
        const data = {
          admin: !!user.admin,
          id: user.sub,
          username: user.name,
          last_login: Date.now()
        };
        logger.info(data);
        await asyncQuery(userSql.loginSuccess, [
          intToTimestamp(Date.now()),
          username,
          username
        ]);
        return { success: true, token: jwt.getToken(data) };
      }
      await asyncQuery(userSql.loginFail, [
        intToTimestamp(Date.now()),
        username,
        username
      ]);
    }
    return {
      attempts: attempts + 1,
      success: false,
      status: 400,
      message: "Invalid username/email or password"
    };
  } catch (error) {
    logger.error(error);
    return {
      error,
      message: "There was a problem logging in",
      status: 500,
      success: false
    };
  }
};
