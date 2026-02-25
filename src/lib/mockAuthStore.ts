import type { User } from '../context/AuthContext';

interface MockAccount extends User {
    password: string;
}

const STORAGE_KEY = 'sermuno_mock_accounts';

const DEFAULT_ACCOUNTS: Record<string, MockAccount> = {
    'admin@unidesk.com': {
        id: 'mock-admin-001',
        email: 'admin@unidesk.com',
        firstName: 'Admin',
        lastName: 'User',
        fullName: 'Admin User',
        organizationId: 'org-1',
        role: 'ADMIN',
        locale: 'en',
        permissions: ['read', 'write'],
        mfaEnabled: true,
        provider: 'credentials',
        password: 'admin123'
    },
    'test@email.com': {
        id: 'mock-user-001',
        email: 'test@email.com',
        firstName: 'Test',
        lastName: 'User',
        fullName: 'Test User',
        organizationId: 'org-1',
        role: 'USER',
        locale: 'en',
        permissions: ['read'],
        mfaEnabled: false,
        provider: 'credentials',
        password: 'Test123'
    }
};

function normalizeEmail(email: string) {
    return email.trim().toLowerCase();
}

function readStoredAccounts(): Record<string, MockAccount> {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        return JSON.parse(raw) as Record<string, MockAccount>;
    } catch (error) {
        console.error('Failed to read mock accounts:', error);
        return {};
    }
}

function saveAccounts(accounts: Record<string, MockAccount>) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

export function getAllMockAccounts(): Record<string, MockAccount> {
    return { ...DEFAULT_ACCOUNTS, ...readStoredAccounts() };
}

export function getMockAccountByEmail(email: string): MockAccount | null {
    const normalized = normalizeEmail(email);
    const accounts = getAllMockAccounts();
    return accounts[normalized] || null;
}

export function verifyMockCredentials(email: string, password: string): MockAccount | null {
    const account = getMockAccountByEmail(email);
    if (!account) return null;
    return account.password === password ? account : null;
}

export function upsertMockAccount(user: User, password?: string) {
    const normalized = normalizeEmail(user.email);
    const accounts = getAllMockAccounts();
    const existing = accounts[normalized];

    accounts[normalized] = {
        ...(existing || DEFAULT_ACCOUNTS[normalized] || {
            id: user.id,
            email: normalized,
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            fullName: user.fullName || normalized,
            organizationId: user.organizationId || 'org-1',
            role: user.role || 'USER',
            locale: user.locale || 'en',
            permissions: user.permissions || ['read'],
            mfaEnabled: !!user.mfaEnabled,
            provider: user.provider || 'credentials',
            password: 'mock123'
        }),
        ...existing,
        ...user,
        email: normalized,
        password: password ?? existing?.password ?? DEFAULT_ACCOUNTS[normalized]?.password ?? 'mock123'
    };

    saveAccounts(accounts);
}

export function createMockAccount(input: { email: string; password: string; user: User }) {
    upsertMockAccount({ ...input.user, email: normalizeEmail(input.email) }, input.password);
}

export function isKnownMockAccount(email: string) {
    return !!getMockAccountByEmail(email);
}
