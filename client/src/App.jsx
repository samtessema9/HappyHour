import { useContext, useEffect } from 'react'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { PrimaryContext } from './context/PrimaryContext';
import { api } from './api';
import './App.css'
import Home from './pages/Home'
import Details from './pages/Details'
import Navbar from './components/Navbar'
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import User from './components/User';
import AddVenue from './pages/AddVenue';
import EditUser from './components/EditUser';
import FavoriteVenues from './pages/FavoriteVenues';


const App = () => {
  const {isLoggedIn, loggedInUser, setLoggedInUser, setIsLoggedIn} = useContext(PrimaryContext);

  // Restore the session of someone who signed in earlier.
  useEffect(() => {
    if (!localStorage.getItem('token')) return
    api('/users')
      .then((user) => {
        setLoggedInUser(user)
        setIsLoggedIn(true)
      })
      .catch((err) => {
        if (err.status === 401) localStorage.removeItem('token')
      })
  }, [setIsLoggedIn, setLoggedInUser])

  return (
    <>
      <Router>
        {isLoggedIn ? <h2>Hey, {loggedInUser.name}</h2> : <h2>Happy Hour</h2>}
        <Navbar />
        <hr />
        <Routes>
          <Route exact path="/" element={<Home />} />
          <Route path="/details" element={<Details />} />
          <Route path="/signIn" element={<SignIn />} />
          <Route path="/signUp" element={<SignUp />} />
          <Route path="/user" element={<User />} />
          <Route path="/editUser" element={<EditUser />} />
          <Route path="/addVenue" element={<AddVenue />} />
          <Route path="/favoriteVenues" element={<FavoriteVenues />} />
        </Routes>
      </Router>

    </>
        
  )
}

export default App

