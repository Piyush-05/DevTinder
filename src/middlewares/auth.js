const User = require("../models/user");
const jwt = require("jsonwebtoken");

const userAuth = async (req, res, next) => {
  const { token } = req.cookies || {};
  if (!token) {
    return res.status(401).send("Unauthorized Access. Please Login");
  }

  try {
    const decodedMsg = jwt.verify(token, "30LPA");
    const { _id } = decodedMsg;

    const user = await User.findById(_id);
    if (!user) {
      return res.status(401).send("Unauthorized Access. Please Login");
    }

    req.user = user;

    return next();
  } catch (error) {
    if (
      ["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(
        error.name,
      )
    ) {
      return res.status(401).send("Unauthorized Access. Please Login");
    }
    return res.status(500).send("Unable to verify user session");
  }
};

module.exports = {
  userAuth,
};
