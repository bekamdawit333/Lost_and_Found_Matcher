
import {
  closeLostReport,
  createLostReport,
  getLostReport,
  listLostReports,
  updateLostReport,
} from "./lost-reports.service.js";

export async function createLostReportHandler(req, res) {
  const report = await createLostReport(req.user.id, req.body);

  return res.status(201).json({
    message: "Lost report created successfully",
    data: report,
  });
}

export async function listLostReportsHandler(req, res) {
  const reports = await listLostReports(req.user);

  return res.status(200).json({
    data: reports,
  });
}

export async function getLostReportHandler(req, res) {
  const report = await getLostReport(Number(req.params.id), req.user);

  return res.status(200).json({
    data: report,
  });
}

export async function updateLostReportHandler(req, res) {
  const report = await updateLostReport(
    Number(req.params.id),
    req.user,
    req.body,
  );

  return res.status(200).json({
    message: "Lost report updated successfully",
    data: report,
  });
}

export async function closeLostReportHandler(req, res) {
  const report = await closeLostReport(Number(req.params.id), req.user);

  return res.status(200).json({
    message: "Lost report closed successfully",
    data: report,
  });
}
