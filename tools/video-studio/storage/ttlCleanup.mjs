import { assertKeyBelongsToProject } from './storageInterface.mjs';

/**
 * Quét và (chỉ khi dryRun=false VÀ confirmedByAdmin=true) dọn các dự án không hoạt động sau ttlDays ngày.
 * An toàn mặc định: dryRun = true, không xóa tệp khi chưa xác nhận chủ sở hữu.
 */
export async function runTtlCleanup(
  storage,
  {
    ttlDays = 14,
    referenceDate = new Date(),
    dryRun = true,
    confirmedByAdmin = false,
    verifyOwner = null,
  } = {},
) {
  const safeTtlDays = Math.max(1, Number(ttlDays) || 14);
  const cutoffMs = referenceDate.getTime() - safeTtlDays * 24 * 60 * 60 * 1000;
  const cutoffIso = new Date(cutoffMs).toISOString();

  const allProjectFiles = await storage.listPrefix('projects');
  const projectJsonKeys = allProjectFiles
    .map((item) => item.key)
    .filter((key) => /^projects\/[^/]+\/project\.json$/.test(key));

  const expiredProjects = [];
  const skippedUnverifiedOwner = [];
  const filesToDelete = [];
  let totalBytesToReclaim = 0;

  for (const jsonKey of projectJsonKeys) {
    const projectId = jsonKey.split('/')[1];
    let projectMeta = null;

    try {
      const buf = await storage.getBuffer(jsonKey);
      projectMeta = JSON.parse(buf.toString('utf8'));
    } catch {
      continue;
    }

    const lastActiveIso = projectMeta.updatedAt || projectMeta.createdAt;
    const lastActiveMs = Date.parse(lastActiveIso || '');
    if (Number.isNaN(lastActiveMs) || lastActiveMs >= cutoffMs) {
      continue;
    }

    const ownerConfirmed =
      typeof verifyOwner === 'function'
        ? Boolean(verifyOwner(projectMeta))
        : Boolean(projectMeta.ownerVerified === true);

    if (!ownerConfirmed) {
      skippedUnverifiedOwner.push({
        projectId,
        name: projectMeta.name || projectId,
        lastActiveAt: lastActiveIso,
        reason: 'Chưa xác minh quyền sở hữu dự án, bỏ qua để bảo vệ dữ liệu.',
      });
      continue;
    }

    const ownedFiles = allProjectFiles
      .filter((item) => item.key.startsWith(`projects/${projectId}/`))
      .map((item) => ({
        key: assertKeyBelongsToProject(item.key, projectId),
        sizeBytes: item.sizeBytes,
      }));

    const projectBytes = ownedFiles.reduce((sum, f) => sum + f.sizeBytes, 0);
    totalBytesToReclaim += projectBytes;

    expiredProjects.push({
      projectId,
      name: projectMeta.name || projectId,
      lastActiveAt: lastActiveIso,
      fileCount: ownedFiles.length,
      sizeBytes: projectBytes,
    });

    for (const file of ownedFiles) {
      filesToDelete.push(file.key);
    }
  }

  let deletedCount = 0;
  const shouldExecuteDelete = dryRun === false && confirmedByAdmin === true;

  if (shouldExecuteDelete) {
    for (const proj of expiredProjects) {
      const res = await storage.deletePrefix(`projects/${proj.projectId}`);
      deletedCount += res.deletedCount;
    }
  }

  return {
    dryRun: !shouldExecuteDelete,
    ttlDays: safeTtlDays,
    cutoffIso,
    scannedProjects: projectJsonKeys.length,
    expiredProjects,
    skippedUnverifiedOwner,
    filesToDelete,
    totalBytesToReclaim,
    deletedCount,
  };
}
