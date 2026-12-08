import { removeFoundItem, removeLostReport } from "./moderation.service.js";

export async function handleRemoveLostReport(req, res) {
  const result = await removeLostReport(req.params.id, req.user.id, req.body.reason);
  return res.status(200).json(result);
}

export async function handleRemoveFoundItem(req, res) {
  const result = await removeFoundItem(req.params.id, req.user.id, req.body.reason);
  return res.status(200).json(result);
}
