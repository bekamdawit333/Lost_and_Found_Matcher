import {
  changeUserPassword,
  loginUser,
  logoutSession,
  registerUser,
  renewSession,
} from "./auth.service.js";

export async function register(req, res) {
  const user = await registerUser(req.body);
  return res.status(201).json({ user });
}

export async function login(req, res) {
  const session = await loginUser(req.body);
  return res.status(200).json(session);
}

export async function logout(req, res) {
  await logoutSession(req.session.id);
  return res.status(200).json({ message: "Signed out successfully" });
}

export async function renew(req, res) {
  const session = await renewSession(req.session.id);
  return res.status(200).json(session);
}

export async function changePassword(req, res) {
  await changeUserPassword(req.user.id, req.body);
  return res.status(200).json({ message: "Password changed successfully" });
}

export async function me(req, res) {
  return res.status(200).json({
    user: req.user,
    session: req.session,
  });
}
