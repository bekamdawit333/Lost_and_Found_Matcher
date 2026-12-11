import { setUserActiveStatus, updateUserRole } from "./users.service.js";

export async function changeRole(req, res) {
  const user = await updateUserRole(req.params.id, req.body.role, req.user.id);
  return res.status(200).json({ user });
}

export async function changeStatus(req, res) {
  const user = await setUserActiveStatus(req.params.id, req.body.isActive, req.user.id);
  return res.status(200).json({ user });
}

export async function deactivateUser(req, res) {
  const user = await setUserActiveStatus(req.params.id, false, req.user.id);
  return res.status(200).json({ user });
}

export async function reactivateUser(req, res) {
  const user = await setUserActiveStatus(req.params.id, true, req.user.id);
  return res.status(200).json({ user });
}
