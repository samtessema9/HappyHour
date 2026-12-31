import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Container from '@mui/material/Container'
import Header from './components/Header'
import Message from './components/Message'
import RequireUser from './components/RequireUser'
import Account from './pages/Account'
import Favorites from './pages/Favorites'
import Home from './pages/Home'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Venue from './pages/Venue'

// New pages open at the top. Going back keeps the browser's own scroll position.
const useScrollToTop = () => {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigationType])
}

const App = () => {
  useScrollToTop()

  return (
    <>
      <Header />
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, sm: 4 } }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/venues/:id" element={<Venue />} />
          <Route path="/signIn" element={<SignIn />} />
          <Route path="/signUp" element={<SignUp />} />
          <Route element={<RequireUser />}>
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/account" element={<Account />} />
          </Route>
          <Route path="*" element={<Message title="Page not found" action="See all happy hours" to="/" />} />
        </Routes>
      </Container>
    </>
  )
}

export default App
