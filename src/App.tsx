import { Suspense, lazy } from 'react'
import { ThemeProvider } from './hooks/useTheme.tsx'
import TerminalSecret from './components/TerminalSecret.tsx'
import SecretRoom from './components/SecretRoom.tsx'
import Home from './pages/Home.tsx'
import SoundFeedback from './components/SoundFeedback.tsx'

const Lab = lazy(() => import('./components/Lab.tsx'))

export default function App() {
  return (
    <ThemeProvider>
      <SoundFeedback />
      <Home />
      <SecretRoom />
      <TerminalSecret />
      <Suspense fallback={null}>
        <Lab />
      </Suspense>
    </ThemeProvider>
  )
}
