import {
  LIMITS,
  R2_CONFIG,
  STORAGE_DRIVER,
  TTL_DAYS,
  WORKSPACE_ROOT,
} from '../config.mjs';
import { createStorageAdapter, runTtlCleanup } from '../storage/index.mjs';

/**
 * Script chạy dọn dẹp TTL 14 ngày an toàn cho lưu trữ Local hoặc Cloudflare R2.
 * MẶC ĐỊNH LUÔN LÀ DRY-RUN (chỉ liệt kê, KHÔNG xóa tệp).
 * Chỉ thực thi xóa khi truyền ĐỒNG THỜI cả hai cờ: --execute --confirm-admin.
 */
const args = new Set(process.argv.slice(2));
const executeRequested = args.has('--execute');
const confirmedByAdmin = args.has('--confirm-admin');
const dryRun = !(executeRequested && confirmedByAdmin);

const { adapter, fallbackUsed, warning } = createStorageAdapter({
  driver: STORAGE_DRIVER,
  workspaceRoot: WORKSPACE_ROOT,
  r2Config: R2_CONFIG,
  maxUserBytes: LIMITS.maxUserBytes,
  quotaWarnRatio: LIMITS.quotaWarnRatio,
});

const report = await runTtlCleanup(adapter, {
  ttlDays: TTL_DAYS,
  dryRun,
  confirmedByAdmin: !dryRun,
});

console.log(
  JSON.stringify(
    {
      driver: adapter.driver,
      fallbackUsed,
      warning,
      ...report,
    },
    null,
    2,
  ),
);
