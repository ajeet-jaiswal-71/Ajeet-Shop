const asyncHandler = require("../utils/asyncHandler");
const { ok, created } = require("../utils/response");
const authService = require("../services/authService");

exports.register = asyncHandler(async (req, res) =>
  created(res, await authService.register(req.body), "Registration successful"),
);
exports.login = asyncHandler(async (req, res) =>
  ok(
    res,
    await authService.login(req.body.email, req.body.password),
    "Login successful",
  ),
);
exports.adminLogin = asyncHandler(async (req, res) =>
  ok(
    res,
    await authService.login(req.body.email, req.body.password, {
      adminOnly: true,
    }),
    "Admin login successful",
  ),
);
exports.forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  ok(
    res,
    {},
    "If an account exists for this email, a password reset link has been sent.",
  );
});
exports.resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  ok(res, {}, "Password updated. You can now log in.");
});
exports.logout = (_req, res) => ok(res, {}, "Logged out");
exports.me = (req, res) => ok(res, { user: req.user });
