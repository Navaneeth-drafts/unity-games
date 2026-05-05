import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import { DashboardShell } from './components/layout/DashboardShell'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { DashHome } from './pages/DashHome'
import { GamesHub } from './pages/GamesHub'
import { GameDetail } from './pages/GameDetail'
import { Contests } from './pages/Contests'
import { ContestBattle } from './pages/ContestBattle'
import { BuyAgent } from './pages/BuyAgent'
import { Marketplace } from './pages/Marketplace'
import { MyAgents } from './pages/MyAgents'
import { Arena } from './pages/Arena'
import { TrainingLab } from './pages/TrainingLab'
import { VPS } from './pages/VPS'
import { Wallet } from './pages/Wallet'
import { Leaderboard } from './pages/Leaderboard'
import { Settings } from './pages/Settings'
import { RequireAuth } from './components/auth/RequireAuth'

export default function App() {
  return (
    <Routes>
      {/* Landing page — cinematic 3D scroll experience */}
      <Route path="/" element={<LandingPage />} />

      {/* Auth pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Dashboard — all app pages under /app */}
      <Route path="/app" element={
        <RequireAuth>
          <DashboardShell />
        </RequireAuth>
      }>
        <Route index element={<DashHome />} />
        <Route path="games" element={<GamesHub />} />
        <Route path="games/:gameId" element={<GameDetail />} />
        <Route path="contests" element={<Contests />} />
        <Route path="contests/:contestId/battle" element={<ContestBattle />} />
        <Route path="buy" element={<BuyAgent />} />
        <Route path="marketplace" element={<Marketplace />} />
        <Route path="agents" element={<MyAgents />} />
        <Route path="arena" element={<Arena />} />
        <Route path="train" element={<TrainingLab />} />
        <Route path="vps" element={<VPS />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
