import { MOCK_ORGANIZATION } from '../mockData';

const STORAGE_KEY = 'sermuno:mock-organization-settings';
export const ORGANIZATION_UPDATED_EVENT = 'sermuno:organization-updated';

export type MockOrganizationSettings = typeof MOCK_ORGANIZATION & {
    logoUrl?: string;
    enforceMfa?: boolean;
};

const DEFAULT_ORG_EXTRAS: Pick<MockOrganizationSettings, 'enforceMfa'> = {
    enforceMfa: false,
};

export function getMockOrganizationSettings(): MockOrganizationSettings {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...MOCK_ORGANIZATION, ...DEFAULT_ORG_EXTRAS };
        const parsed = JSON.parse(raw) as Partial<MockOrganizationSettings>;
        return { ...MOCK_ORGANIZATION, ...DEFAULT_ORG_EXTRAS, ...parsed };
    } catch {
        return { ...MOCK_ORGANIZATION, ...DEFAULT_ORG_EXTRAS };
    }
}

export function saveMockOrganizationSettings(data: MockOrganizationSettings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent(ORGANIZATION_UPDATED_EVENT, { detail: data }));
}
