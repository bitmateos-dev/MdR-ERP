(function (global) {
    const SESSION_KEY = 'mdr_erp_session_v3';
    const ATTEMPTS_KEY = 'mdr_erp_login_attempts_v1';
    const MAX_ATTEMPTS = 5;
    const LOCK_SECONDS = 30;
    const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;

    const cleanUser = (user) => {
        if (!user) return null;
        const { passwordHash, passwordSalt, password, ...safe } = user;
        return safe;
    };

    const digest = async (value) => {
        if (!global.crypto?.subtle) throw new Error('Web Crypto API no disponible');
        const bytes = new TextEncoder().encode(value);
        const hash = await global.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(hash)).map(byte => byte.toString(16).padStart(2, '0')).join('');
    };

    const secureEquals = (left = '', right = '') => {
        if (left.length !== right.length) return false;
        let diff = 0;
        for (let i = 0; i < left.length; i += 1) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
        return diff === 0;
    };

    class AuthManager {
        constructor() {
            this.user = null;
            this.users = [];
        }

        configure(users = []) {
            this.users = Array.isArray(users) ? users : [];
            return this;
        }

        getAttemptState() {
            try { return JSON.parse(sessionStorage.getItem(ATTEMPTS_KEY) || '{}'); }
            catch (_) { return {}; }
        }

        setAttemptState(state) {
            sessionStorage.setItem(ATTEMPTS_KEY, JSON.stringify(state));
        }

        getLockStatus(username) {
            const state = this.getAttemptState();
            const record = state[username] || { count: 0, lockedUntil: 0 };
            const now = Date.now();
            if (record.lockedUntil > now) {
                return { locked: true, retryAfter: Math.ceil((record.lockedUntil - now) / 1000) };
            }
            if (record.lockedUntil && record.lockedUntil <= now) {
                delete state[username];
                this.setAttemptState(state);
            }
            return { locked: false, retryAfter: 0 };
        }

        registerFailure(username) {
            const state = this.getAttemptState();
            const record = state[username] || { count: 0, lockedUntil: 0 };
            record.count += 1;
            if (record.count >= MAX_ATTEMPTS) {
                record.count = 0;
                record.lockedUntil = Date.now() + LOCK_SECONDS * 1000;
            }
            state[username] = record;
            this.setAttemptState(state);
            return this.getLockStatus(username);
        }

        clearFailures(username) {
            const state = this.getAttemptState();
            delete state[username];
            this.setAttemptState(state);
        }

        async login(username, password) {
            const normalizedUsername = String(username || '').trim();
            const lock = this.getLockStatus(normalizedUsername);
            if (lock.locked) return { ok: false, reason: 'temporarily_locked', retryAfter: lock.retryAfter };

            const user = this.users.find(item => item.username === normalizedUsername);
            if (!user || !user.passwordHash || !user.passwordSalt) {
                this.registerFailure(normalizedUsername);
                return { ok: false, reason: 'invalid_credentials' };
            }

            try {
                const candidateHash = await digest(`${user.passwordSalt}:${String(password || '')}`);
                if (!secureEquals(candidateHash, user.passwordHash)) {
                    const updatedLock = this.registerFailure(normalizedUsername);
                    return updatedLock.locked
                        ? { ok: false, reason: 'temporarily_locked', retryAfter: updatedLock.retryAfter }
                        : { ok: false, reason: 'invalid_credentials' };
                }
            } catch (error) {
                global.CRMLogger?.error?.('No se pudo validar la contraseña', { error: error.message });
                return { ok: false, reason: 'crypto_unavailable' };
            }

            this.clearFailures(normalizedUsername);
            this.user = cleanUser(user);
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({
                userId: user.id,
                issuedAt: Date.now(),
                expiresAt: Date.now() + SESSION_MAX_AGE_MS
            }));
            global.CRMEventBus?.emit('auth:login', { user: this.user });
            return { ok: true, user: this.user };
        }

        restore() {
            try {
                const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
                if (!session?.userId || !session?.expiresAt || session.expiresAt <= Date.now()) {
                    sessionStorage.removeItem(SESSION_KEY);
                    return null;
                }
                const user = this.users.find(item => item.id === session.userId);
                if (!user) return null;
                this.user = cleanUser(user);
                global.CRMEventBus?.emit('auth:restored', { user: this.user });
                return this.user;
            } catch (_) {
                sessionStorage.removeItem(SESSION_KEY);
                return null;
            }
        }

        logout() {
            const previous = this.user;
            this.user = null;
            sessionStorage.removeItem(SESSION_KEY);
            global.CRMEventBus?.emit('auth:logout', { user: previous });
        }

        current() { return this.user; }
        isAuthenticated() { return Boolean(this.user); }
    }

    global.CRMAuth = new AuthManager();
})(window);
