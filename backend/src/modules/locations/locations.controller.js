
import {
  createLocation,
  listLocations,
  updateLocation,
} from "./locations.service.js";

export async function createLocationHandler(req, res) {
  const location = await createLocation(req.body.name);

  return res.status(201).json({
    message: "Location created successfully",
    data: location,
  });
}

export async function listLocationsHandler(req, res) {
  const includeInactive =
    req.user.role === "ADMIN" && req.query.includeInactive === "true";

  const locations = await listLocations(includeInactive);

  return res.status(200).json({
    data: locations,
  });
}

export async function updateLocationHandler(req, res) {
  const location = await updateLocation(
    Number(req.params.id),
    req.body,
  );

  return res.status(200).json({
    message: "Location updated successfully",
    data: location,
  });
}
