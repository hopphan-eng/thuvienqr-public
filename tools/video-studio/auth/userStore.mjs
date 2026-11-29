import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Kho quản lý tài khoản gọn nhẹ lưu trên đĩa (JSON ghi nguyên tử + cache RAM).
 * Phục vụ xác thực Google OAuth 2.0, thu hồi phiên tức thì (tokenVersion) và khóa tài khoản.
 */
export class UserStore {
  constructor({ filePath, adminEmails = new Set() } = {}) {
    this.filePath = filePath;
    this.adminEmails = adminEmails instanceof Set ? adminEmails : new Set();
    this.usersById = new Map();
    this.usersByEmail = new Map();
    this.loaded = false;
    this.writeTail = Promise.resolve();
  }

  _normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  _resolveRoleForEmail(email, existingRole = 'user') {
    const norm = this._normalizeEmail(email);
    if (norm && this.adminEmails.has(norm)) return 'admin';
    return existingRole === 'admin' && this.adminEmails.size === 0 ? 'admin' : 'user';
  }

  async ensureLoaded() {
    if (this.loaded) return;
    this.loaded = true;
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed?.users) ? parsed.users : [];
      for (const user of list) {
        if (!user?.ownerId) continue;
        const normalized = {
          ...user,
          email: this._normalizeEmail(user.email),
          role: this._resolveRoleForEmail(user.email, user.role),
          status: user.status === 'locked' ? 'locked' : 'active',
          tokenVersion: Number.isInteger(user.tokenVersion) && user.tokenVersion > 0 ? user.tokenVersion : 1,
        };
        this.usersById.set(normalized.ownerId, normalized);
        if (normalized.email) {
          this.usersByEmail.set(normalized.email, normalized);
        }
      }
    } catch {
      // Chưa có file users.json — khởi tạo rỗng an toàn
    }
  }

  async _persist() {
    const task = this.writeTail.then(async () => {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const payload = JSON.stringify(
        {
          version: 1,
          updatedAt: new Date().toISOString(),
          users: [...this.usersById.values()],
        },
        null,
        2,
      );
      const tmpPath = `${this.filePath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
      await fs.writeFile(tmpPath, payload, 'utf8');
      await fs.rename(tmpPath, this.filePath);
    });
    this.writeTail = task.catch(() => {});
    return task;
  }

  _generateOwnerId(provider, providerSub) {
    const digest = crypto
      .createHash('sha256')
      .update(`${provider}:${providerSub}`)
      .digest('hex')
      .slice(0, 16);
    return `usr_${digest}`;
  }

  async getUserByOwnerId(ownerId) {
    await this.ensureLoaded();
    return this.usersById.get(String(ownerId || '')) || null;
  }

  async listUsers() {
    await this.ensureLoaded();
    return [...this.usersById.values()].map((u) => ({
      ownerId: u.ownerId,
      email: u.email,
      displayName: u.displayName,
      role: u.role,
      status: u.status,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    }));
  }

  async upsertGoogleUser({ sub, email, name, picture = '' }) {
    await this.ensureLoaded();
    const normEmail = this._normalizeEmail(email);
    if (!sub || !normEmail) {
      throw new Error('Thông tin tài khoản Google thiếu mã định danh hoặc email.');
    }

    const ownerId = this._generateOwnerId('google', String(sub));
    const now = new Date().toISOString();
    const existing = this.usersById.get(ownerId) || this.usersByEmail.get(normEmail) || null;

    if (existing) {
      existing.email = normEmail;
      existing.displayName = String(name || existing.displayName || normEmail).slice(0, 120);
      existing.picture = typeof picture === 'string' ? picture.slice(0, 500) : existing.picture || '';
      existing.role = this._resolveRoleForEmail(normEmail, existing.role);
      existing.lastLoginAt = now;
      this.usersById.set(existing.ownerId, existing);
      this.usersByEmail.set(normEmail, existing);
      await this._persist();
      return { ...existing };
    }

    const created = {
      ownerId,
      provider: 'google',
      providerSub: String(sub),
      email: normEmail,
      displayName: String(name || normEmail).slice(0, 120),
      picture: typeof picture === 'string' ? picture.slice(0, 500) : '',
      role: this._resolveRoleForEmail(normEmail, 'user'),
      status: 'active',
      tokenVersion: 1,
      createdAt: now,
      lastLoginAt: now,
    };

    this.usersById.set(created.ownerId, created);
    this.usersByEmail.set(normEmail, created);
    await this._persist();
    return { ...created };
  }

  async bumpTokenVersion(ownerId) {
    await this.ensureLoaded();
    const user = this.usersById.get(String(ownerId || ''));
    if (!user) return null;
    user.tokenVersion = (user.tokenVersion || 1) + 1;
    await this._persist();
    return { ...user };
  }

  async setUserStatus(ownerId, status) {
    await this.ensureLoaded();
    const user = this.usersById.get(String(ownerId || ''));
    if (!user) return null;
    const safeStatus = status === 'locked' ? 'locked' : 'active';
    user.status = safeStatus;
    if (safeStatus === 'locked') {
      user.tokenVersion = (user.tokenVersion || 1) + 1;
    }
    await this._persist();
    return { ...user };
  }
}
