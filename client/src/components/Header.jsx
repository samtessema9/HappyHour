import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import AccountIcon from '@mui/icons-material/AccountCircleOutlined'
import FavoriteIcon from '@mui/icons-material/FavoriteBorder'
import { useUser } from '../hooks/useUser'

const AccountMenu = ({ user, onSignOut }) => {
  const [anchor, setAnchor] = useState(null)
  const close = () => setAnchor(null)

  return (
    <>
      <IconButton aria-label="Account menu" aria-haspopup="true" color="inherit" onClick={(e) => setAnchor(e.currentTarget)}>
        <AccountIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
        <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1 }}>
          Signed in as {user.name}
        </Typography>
        <Divider />
        {user.isAdmin && (
          <MenuItem component={Link} to="/review" onClick={close}>
            Review queue
          </MenuItem>
        )}
        <MenuItem component={Link} to="/account" onClick={close}>
          Account
        </MenuItem>
        <MenuItem
          onClick={() => {
            close()
            onSignOut()
          }}
        >
          Sign out
        </MenuItem>
      </Menu>
    </>
  )
}

const Header = () => {
  const { user, isPending, signOut } = useUser()
  const navigate = useNavigate()

  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1 }}>
          <Typography
            component={Link}
            to="/"
            variant="h2"
            sx={{ mr: 'auto', color: 'primary.main', textDecoration: 'none' }}
          >
            HappyHour
          </Typography>
          <Button component={Link} to="/venues/new" startIcon={<AddIcon />} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
            Add a venue
          </Button>
          <IconButton
            component={Link}
            to="/venues/new"
            aria-label="Add a venue"
            color="inherit"
            sx={{ display: { sm: 'none' } }}
          >
            <AddIcon />
          </IconButton>
          <IconButton component={Link} to="/favorites" aria-label="Favorites" color="inherit">
            <FavoriteIcon />
          </IconButton>
          {user && (
            <AccountMenu
              user={user}
              onSignOut={() => {
                signOut()
                navigate('/')
              }}
            />
          )}
          {!user && !isPending && (
            <Button component={Link} to="/signIn">
              Sign in
            </Button>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default Header
