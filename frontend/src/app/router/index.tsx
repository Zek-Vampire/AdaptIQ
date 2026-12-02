import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';

import { ProtectedRoute, PublicOnlyRoute } from '@/features/auth/RouteGuards';
import LandingPage from '@/features/landing/LandingPage';

import { AppLayout } from '../layouts/AppLayout';
import { PublicLayout } from '../layouts/PublicLayout';

import { NotFoundRoute } from './NotFoundPage';

/*
 * Only the landing page is part of the entry bundle: it is the public first
 * paint. Every other screen — including the auth forms — is fetched when its
 * route is first visited, so React Flow, Monaco, and the charting library are
 * never downloaded by a visitor who only looks at the marketing page.
 */
const LoginPage = lazy(() => import('@/features/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/RegisterPage'));
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const LearningPathsPage = lazy(() => import('@/features/learning-paths/LearningPathsPage'));
const LearningPathDetailPage = lazy(() => import('@/features/learning-paths/LearningPathDetailPage'));
const SkillsPage = lazy(() => import('@/features/skills/SkillsPage'));
const SkillDetailPage = lazy(() => import('@/features/skills/SkillDetailPage'));
const SkillGraphPage = lazy(() => import('@/features/skill-graph/SkillGraphPage'));
const CodingLabPage = lazy(() => import('@/features/coding-lab/CodingLabPage'));
const RecommendationsPage = lazy(() => import('@/features/recommendations/RecommendationsPage'));
const AnalyticsPage = lazy(() => import('@/features/analytics/AnalyticsPage'));
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage'));
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'));

/**
 * Route map (Documents/05_API_Contract.docx and the Phase 1 routing spec).
 *
 * Public:        /, /login, /register
 * Authenticated: /dashboard, /learning-paths, /learning-paths/:id, /skills,
 *                /skills/:id, /skill-graph, /coding-lab, /analytics,
 *                /recommendations, /profile, /settings
 */
export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'learning-paths', element: <LearningPathsPage /> },
          { path: 'learning-paths/:id', element: <LearningPathDetailPage /> },
          { path: 'skills', element: <SkillsPage /> },
          { path: 'skills/:id', element: <SkillDetailPage /> },
          { path: 'skill-graph', element: <SkillGraphPage /> },
          { path: 'coding-lab', element: <CodingLabPage /> },
          { path: 'analytics', element: <AnalyticsPage /> },
          { path: 'recommendations', element: <RecommendationsPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  // Catch-all: public by route, shell chosen from the session in NotFoundRoute.
  { path: '*', element: <NotFoundRoute /> },
];

export const router = createBrowserRouter(routes);
