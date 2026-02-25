import React from 'react';
import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Register from './pages/auth/Register';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import AuthCodePage from './pages/auth/AuthCodePage';
import MfaSetup from './components/MfaSetup';
import RequireAuth from './components/RequireAuth';
import MainLayout from './layouts/MainLayout';
import AcceptInvite from './pages/auth/AcceptInvite';

// Refactored pages in folder structure
import Dashboard from './pages/dashboard/UserDashboard';
import InboxPage from './pages/inbox/InboxPage';
import UsersPage from './pages/users/UsersPage';
import TeamsPage from './pages/teams/TeamsPage';
import MailboxesPage from './pages/mailboxes/MailboxesPage';
import SettingsPage from './pages/settings/SettingsPage';
import ProfilePage from './pages/profile/ProfilePage';
import PlansPage from './pages/plans/PlansPage';
import BillingManagePage from './pages/billing/BillingManagePage';

// New pages
import CalendarPage from './pages/calendar/CalendarPage';
import ContactsPage from './pages/contacts/ContactsPage';
import ReportsPage from './pages/reports/ReportsPage';
import TagsPage from './pages/tags/TagsPage';
import RulesPage from './pages/rules/RulesPage';
import SLAPage from './pages/sla/SLAPage';
import SignaturesPage from './pages/signatures/SignaturesPage';
import TemplatesPage from './pages/templates/TemplatesPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import WebhooksPage from './pages/webhooks/WebhooksPage';
import AuditPage from './pages/audit/AuditPage';
import ExportPage from './pages/export/ExportPage';

function App() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/signup" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/auth-code" element={<AuthCodePage />} />
            <Route path="/accept-invite" element={<AcceptInvite />} />

            <Route element={
                <RequireAuth>
                    <MainLayout />
                </RequireAuth>
            }>
                <Route path="/mfa-setup" element={<MfaSetup />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/inbox" element={<InboxPage />} />
                <Route path="/inbox/:filter" element={<InboxPage />} />
                <Route path="/inbox/ticket/:ticketId" element={<InboxPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/contacts" element={<ContactsPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/plans" element={<PlansPage />} />
                <Route path="/billing/manage" element={<BillingManagePage />} />

                {/* New Module Routes */}
                <Route path="/tags" element={<TagsPage />} />
                <Route path="/rules" element={<RulesPage />} />
                <Route path="/sla" element={<SLAPage />} />
                <Route path="/signatures" element={<SignaturesPage />} />
                <Route path="/templates" element={<TemplatesPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/webhooks" element={<WebhooksPage />} />
                <Route path="/audit" element={<AuditPage />} />
                <Route path="/export" element={<ExportPage />} />

                <Route path="/settings">
                    <Route path="organization" element={<SettingsPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="teams" element={<TeamsPage />} />
                    <Route path="mailboxes" element={<MailboxesPage />} />
                    <Route path="users" element={<UsersPage />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;
