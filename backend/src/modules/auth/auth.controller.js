import { loginUser, registerUser } from "./auth.service.js";

export async function register(req, res) {
  const user = await registerUser(req.body);
  return res.status(201).json({ user });
}

export async function login(req, res) {
  const session = await loginUser(req.body);
  return res.status(200).json(session);
}

export async function me(req, res) {
  return res.status(200).json({
    user: req.user,
    session: req.session,
  });
}
