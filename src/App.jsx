import ImageToPdf from './components/ImageToPdf/ImageToPdf'
import SocialLinks from './components/SocialLinks/SocialLinks'
import Footer from './components/Footer/Footer'
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary'
import { ThemeProvider } from './contexts/ThemeContext'
import './App.css'

function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <div className="app">
          <ImageToPdf />
          <SocialLinks />
          <Footer />
        </div>
      </ErrorBoundary>
    </ThemeProvider>
  )
}

export default App
