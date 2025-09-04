import { I18nextProvider } from 'react-i18next'
import AuthProvider from './components/auth/AuthProvider'
import Routes from './routes'
import i18n from './i18n'

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <AuthProvider>
        <Routes />
      </AuthProvider>
    </I18nextProvider>
  )
}

export default App
