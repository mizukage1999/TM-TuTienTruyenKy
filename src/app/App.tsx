import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { Toast } from '@/components/common/Toast';
import { FormationPage } from '@/features/formation/FormationPage';
import { LobbyPage } from '@/features/lobby/LobbyPage';
import { ComingSoonPage } from '@/features/lobby/ComingSoonPage';

// Phaser chỉ được tải khi vào trận.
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
              <Route path="tu-luyen" element={<ComingSoonPage feature="cultivation" />} />
              <Route path="tui-do" element={<ComingSoonPage feature="bag" />} />
              <Route path="thanh-tuu" element={<ComingSoonPage feature="achievements" />} />
              <Route path="tong-mon" element={<ComingSoonPage feature="sect" />} />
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
