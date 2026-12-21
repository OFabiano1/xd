import { Suspense, lazy, useEffect, useState } from 'react'
import { ThemeProvider } from './hooks/useTheme.tsx'
import TerminalSecret from './components/TerminalSecret.tsx'
import SecretRoom from './components/SecretRoom.tsx'
import Home from './pages/Home.tsx'
import SoundFeedback from './components/SoundFeedback.tsx'
import SkyScene from './components/SkyScene.tsx'

const Lab = lazy(() => import('./components/Lab.tsx'))

export default function App() {
  const [labRequested, setLabRequested] = useState(() => window.location.hash === '#lab')
  useEffect(() => {
    const sync = () => setLabRequested(window.location.hash === '#lab')
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return (
    <ThemeProvider>
      <SoundFeedback />
      <SkyScene />
      <Home />
      <SecretRoom />
      <TerminalSecret />
      <Suspense fallback={null}>{labRequested && <Lab />}</Suspense>
    </ThemeProvider>
  )
}
