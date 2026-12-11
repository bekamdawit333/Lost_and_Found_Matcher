
import {
  createCategory,
  listCategories,
  updateCategory,
} from "./categories.service.js";

export async function createCategoryHandler(req, res) {
  const category = await createCategory(req.body.name);

  return res.status(201).json({
    message: "Category created successfully",
    data: category,
  });
}

export async function listCategoriesHandler(req, res) {
  const includeInactive =
    req.user.role === "ADMIN" && req.query.includeInactive === "true";

  const categories = await listCategories(includeInactive);

  return res.status(200).json({
    data: categories,
  });
}

export async function updateCategoryHandler(req, res) {
  const category = await updateCategory(
    Number(req.params.id),
    req.body,
  );

  return res.status(200).json({
    message: "Category updated successfully",
    data: category,
  });
}
