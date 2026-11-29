import { LocalStorageAdapter } from './localStorageAdapter.mjs';
import { R2StorageAdapter, validateR2Config } from './r2StorageAdapter.mjs';

export {
  assertKeyBelongsToProject,
  buildProjectStorageKey,
  computeSha256Hex,
  inferContentType,
  normalizeStorageKey,
} from './storageInterface.mjs';
export { LocalStorageAdapter } from './localStorageAdapter.mjs';
export { R2StorageAdapter, validateR2Config } from './r2StorageAdapter.mjs';
export { runTtlCleanup } from './ttlCleanup.mjs';

/**
 * Tạo Storage Adapter theo STORAGE_DRIVER (mặc định: local).
 * Nếu STORAGE_DRIVER=r2 nhưng thiếu biến môi trường R2, tự động fallback về local để không làm hỏng Windows local.
 */
export function createStorageAdapter({
  driver = 'local',
  workspaceRoot,
  r2Config = {},
  maxUserBytes,
  quotaWarnRatio,
  strictR2 = false,
}) {
  const normalizedDriver = String(driver || 'local').toLowerCase().trim();

  if (normalizedDriver === 'r2') {
    const check = validateR2Config(r2Config);
    if (check.valid) {
      return {
        adapter: new R2StorageAdapter({
          ...r2Config,
          maxUserBytes,
          quotaWarnRatio,
        }),
        fallbackUsed: false,
        warning: null,
      };
    }

    const warning = `STORAGE_DRIVER=r2 nhưng thiếu cấu hình (${check.missing.join(', ')}). Đang dùng chế độ local để đảm bảo hoạt động bình thường.`;
    if (strictR2) {
      throw new Error(warning);
    }

    console.warn(`[Video Studio Storage] ${warning}`);
    return {
      adapter: new LocalStorageAdapter({ workspaceRoot, maxUserBytes, quotaWarnRatio }),
      fallbackUsed: true,
      warning,
    };
  }

  return {
    adapter: new LocalStorageAdapter({ workspaceRoot, maxUserBytes, quotaWarnRatio }),
    fallbackUsed: false,
    warning: null,
  };
}
