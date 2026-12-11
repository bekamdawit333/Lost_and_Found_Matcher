
import {
  createFoundItem,
  getFoundItem,
  listFoundItems,
  updateFoundItem,
  withdrawFoundItem,
} from "./found-items.service.js";

export async function createFoundItemHandler(req, res) {
  const item = await createFoundItem(req.user.id, req.body);

  return res.status(201).json({
    message: "Found item created successfully",
    data: item,
  });
}

export async function listFoundItemsHandler(_req, res) {
  const items = await listFoundItems();

  return res.status(200).json({
    data: items,
  });
}

export async function getFoundItemHandler(req, res) {
  const item = await getFoundItem(Number(req.params.id), req.user);

  return res.status(200).json({
    data: item,
  });
}

export async function updateFoundItemHandler(req, res) {
  const item = await updateFoundItem(
    Number(req.params.id),
    req.user,
    req.body,
  );

  return res.status(200).json({
    message: "Found item updated successfully",
    data: item,
  });
}

export async function withdrawFoundItemHandler(req, res) {
  const item = await withdrawFoundItem(Number(req.params.id), req.user);

  return res.status(200).json({
    message: "Found item withdrawn successfully",
    data: item,
  });
}
