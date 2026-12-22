import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { Toast } from '@/components/common/Toast';
import { CampaignPage } from '@/features/campaign/CampaignPage';
import { FormationPage } from '@/features/formation/FormationPage';
import { HeroesPage } from '@/features/heroes/HeroesPage';
import { IdlePage } from '@/features/idle/IdlePage';
import { ActivitiesPage } from '@/features/lobby/ActivitiesPage';
import { ComingSoonPage } from '@/features/lobby/ComingSoonPage';
import { LobbyPage } from '@/features/lobby/LobbyPage';

const BattlePage = lazy(() => import('@/features/battle/BattlePage'));

function Loading() {
  return (
    <div className="grid h-full place-items-center bg-abyss text-gold-2" role="status">
      Đang mở trận đồ...
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<LobbyPage />} />
              <Route path="doi-hinh" element={<FormationPage />} />
              <Route path="tu-si" element={<HeroesPage />} />
              <Route path="chien-dich" element={<CampaignPage />} />
              <Route path="treo-may" element={<IdlePage />} />
              <Route path="hoat-dong" element={<ActivitiesPage />} />
              <Route path="tam-tien-dai" element={<ComingSoonPage feature="summon" />} />
              <Route path="tu-luyen" element={<ComingSoonPage feature="cultivation" />} />
              <Route path="tui-do" element={<ComingSoonPage feature="bag" />} />
              <Route path="thanh-tuu" element={<ComingSoonPage feature="achievements" />} />
              <Route path="tong-mon" element={<ComingSoonPage feature="sect" />} />
              <Route path="dau-truong" element={<ComingSoonPage feature="arena" />} />
              <Route path="tham-hiem" element={<ComingSoonPage feature="explore" />} />
              <Route path="boss" element={<ComingSoonPage feature="boss" />} />
            </Route>
            <Route path="tran-chien/:stageId" element={<BattlePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <Toast />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
