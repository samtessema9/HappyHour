import {useState} from 'react';
import { List, ListItem, ListItemText, ListItemAvatar, Avatar, Button, Divider} from '@mui/material';
import { Image as ImageIcon } from '@mui/icons-material';
import { Work as WorkIcon } from '@mui/icons-material';
import { useContext } from "react";
import { useNavigate } from 'react-router-dom';
import { PrimaryContext } from "../context/PrimaryContext";
import { useMutation } from '@tanstack/react-query';
import { api } from '../api';
import "./index.css"

const User = () => {

    const navigate = useNavigate()
    const [error, setError] = useState('')
    const {loggedInUser, setIsLoggedIn, setLoggedInUser} = useContext(PrimaryContext)

    const deleteUserRequest = useMutation({
      mutationFn: () => api(`/users/${loggedInUser._id}`, { method: 'DELETE' }),
      onSuccess: () => {
        setLoggedInUser({})
        setIsLoggedIn(false)
        localStorage.clear();
        navigate('/')
      },
      onError: () => {
        setError('Could not delete user')
      }
    })

    if (Object.keys(loggedInUser).length === 0) {
        return (
            <p>Log in to view user page.</p>
        )
    }

  return (
    <List
      sx={{
        width: '100%',
        maxWidth: 360,
        bgcolor: 'background.paper',
        paddingLeft: '30em',
        paddingTop: '5em',
        
      }}
    >
      <ListItem>
        <ListItemAvatar>
          <Avatar>
            <ImageIcon />
          </Avatar>
        </ListItemAvatar>
        <ListItemText primary="Name" secondary={loggedInUser.name} />
      </ListItem>
      <Divider variant="inset" component="li" />
      <ListItem>
        <ListItemAvatar>
          <Avatar>
            <WorkIcon />
          </Avatar>
        </ListItemAvatar>
        <ListItemText primary="Username" secondary={loggedInUser.userName} />
      </ListItem>
      <Divider variant="inset" component="li" />
       <Button
        style={{marginTop: "2em"}}
        variant='contained'
        onClick={() => {deleteUserRequest.mutate()}}    
      >
        Delete Account
      </Button>
      {error && <p>{error}</p>}
    </List>
  );
}


export default User;
