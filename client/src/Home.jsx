import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import PetsIcon from '@mui/icons-material/Pets';
import LogoutIcon from '@mui/icons-material/Logout';
import Paper from '@mui/material/Paper';
import './index.css';

export default function Home({username, onLogout}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    //user info
    const [beans, setBeans] = useState(20); //currency earned after each study sess, start with 20
    const [isLoggedIn, setIsLoggedIn] = useState(true);
    //brew
    const[timer, setTimer]= useState(0);
    const[isBrewing, setIsBrewing] = useState(false);
    const[selectedBrew, setSelectedBrew] = useState("affogato");

    const[showLogout, setShowLogout] = useState(false);

   return (
  <Box
    sx={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      bgcolor: "#E6E2D7",
      padding: "24px",
      position: 'relative',
    }}
  >
    <Typography variant="h4" sx={{ fontFamily: "Nunito" ,color: "#3F1D0E" }}>
      affoGATO
    </Typography>
    <Typography sx = {{ fontFamily: "Nunito", color: "#A2663C"}}> Start brewing today! </Typography>
    <Box
        component="img"
        src="/cup.png"
        alt="Cup of coffee"
        sx={{ width: '280px', maxWidth: '80%' }}
    />
    <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx = {{
                position: 'absolute',
                top: '16px',
                left: '16px'
            }}
          >
            <MenuIcon />
    </IconButton>

    <Paper
        sx={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#916F5C',
        }}
    >
        <Typography fontWeight = "bold"> <PetsIcon />{beans} beans</Typography>
    </Paper>
    <Button
        variant = "contained"
        onClick={onLogout}
        sx={{
            backgroundColor: '#916F5C',
            position: 'absolute',
            bottom: '16px',
            right: '16px',
            color: '#FFFFFF',
            borderRadius: '20px',
            padding: '10px 20px',
            '&:hover': {
                backgroundColor: '#684B3D',
            },
        }}
    > <LogoutIcon/> Logout
    </Button>
  </Box>
 
);
}