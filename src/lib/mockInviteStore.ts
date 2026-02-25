import { getMockOrganizationSettings } from './mockOrganizationStore';

const STORAGE_KEY = 'sermuno:mock-invitations';

export type InviteRole = 'admin' | 'manager' | 'user';

export interface MockInvitationRecord {
    token: string;
    email: string;
    role: InviteRole;
    organizationId: string;
    organizationName: string;
    enforceMfa: boolean;
    status: 'pending' | 'accepted';
    createdAt: string;
    expiresAt: string;
}

interface CreateInvitationInput {
    email: string;
    role: InviteRole;
    organizationId?: string;
    organizationName?: string;
    enforceMfa?: boolean;
}

export interface AcceptInvitationInput {
    token: string;
    fullName: string;
    timezone: string;
    password: string;
    mfaEnabled: boolean;
    mfaCode?: string;
}

function readInvites(): MockInvitationRecord[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeInvites(invites: MockInvitationRecord[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invites));
}

function generateToken() {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return `inv_${crypto.randomUUID().replace(/-/g, '')}`;
    }
    return `inv_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

export function createMockInvitation(input: CreateInvitationInput): MockInvitationRecord {
    const org = getMockOrganizationSettings();
    const record: MockInvitationRecord = {
        token: generateToken(),
        email: input.email.trim().toLowerCase(),
        role: input.role,
        organizationId: input.organizationId || org.id,
        organizationName: input.organizationName || org.name,
        enforceMfa: input.enforceMfa ?? true,
        status: 'pending',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    };
    const invites = readInvites().filter(i => i.email !== record.email || i.status !== 'pending');
    invites.unshift(record);
    writeInvites(invites);
    return record;
}

function buildFallbackInvite(token: string): MockInvitationRecord | null {
    if (!token) return null;
    const org = getMockOrganizationSettings();
    const tokenLower = token.toLowerCase();
    const enforceMfa =
        tokenLower.includes('nomfa') ? false :
            tokenLower.includes('mfaon') ? true :
                Boolean(org.enforceMfa);
    return {
        token,
        email: `invited+${token.slice(0, 6).toLowerCase()}@example.com`,
        role: 'user',
        organizationId: org.id,
        organizationName: org.name,
        enforceMfa,
        status: 'pending',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
    };
}

export function getMockInvitationByToken(token: string): MockInvitationRecord | null {
    const invites = readInvites();
    const found = invites.find(invite => invite.token === token);
    return found || buildFallbackInvite(token);
}

export async function acceptMockInvitation(input: AcceptInvitationInput) {
    const invites = readInvites();
    const foundIndex = invites.findIndex(invite => invite.token === input.token);
    if (foundIndex >= 0) {
        invites[foundIndex] = { ...invites[foundIndex], status: 'accepted' };
        writeInvites(invites);
    }

    return {
        email: getMockInvitationByToken(input.token)?.email ?? '',
        fullName: input.fullName,
        timezone: input.timezone,
        mfaEnabled: input.mfaEnabled,
        acceptedAt: new Date().toISOString(),
    };
}
