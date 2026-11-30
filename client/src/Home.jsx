import { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import PetsIcon from '@mui/icons-material/Pets';
import LogoutIcon from '@mui/icons-material/Logout';
import Paper from '@mui/material/Paper';
import './index.css';
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

const formatTime = (seconds) => {
    const hrs = Math.floor(seconds/3600);
    const mins = Math.floor((seconds % 3600)/60);
    const secs = seconds % 60;
    const formatHrs = hrs < 10 ? "0".concat(hrs): String(hrs);
    const formatMins = mins < 10 ? "0".concat(mins): String(mins);
    const formatSecs = secs < 10 ? "0".concat(secs): String(secs);
    return `${formatHrs}:${formatMins}:${formatSecs}`;
}
const tracks = [
    {id: 'cafe', label: "Cafe vibes", file: '/music/sfx/music_for_videos-cafe-music-163375.mp3'},
    {id: 'firstLofi', label: 'Sleepy cat', file: '/music/sfx/lofi_hour-sleepy-cat-118974.mp3'},
    {id : 'whiteNoise', label: "White noise", file: '/music/sfx/marlowemusic-white-noise-588898.mp3'},
    {id: 'secondLofi', label: "Summer rain lofi", file: '/music/sfx/soulprodmusic-summer-rain-145157.mp3'},
    {id: 'thirdLofi', label: 'Tokyo Lofi', file: "/music/sfx/zephiramusic-tokyo-lofi-604786.mp3"}
]

export default function Home({username, token, initialBeans, onLogout}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    //user info
    const [beans, setBeans] = useState(initialBeans); //currency earned after each study sess, start with 20
    const [isLoggedIn, setIsLoggedIn] = useState(true);
    //brew timer
    const[hours, setHours]= useState(0);
    const[minutes, setMinutes] = useState(25);
    const[seconds, setSeconds] = useState(0);
    const[isBrewing, setIsBrewing] = useState(false);
    const[endTime, setEndTime] = useState(null); //when session should finish
    const[secondsLeft, setSecondsLeft] = useState(0); //displaying how much time left
    const[brewDuration, setBrewDuration] = useState(0); //in seconds
    const[toast, setToast] = useState({open: false, message: ''});
    const[selectedSong, setSelectedSong] = useState(tracks[0].id);
    const audioRef = useRef(null); //audio player
    const[isMuted, setIsMuted] = useState(false);


    const[selectedBrew, setSelectedBrew] = useState("affogato");
    const[showLogout, setShowLogout] = useState(false);

    //initialize + start timer
    const handleBrew = () => {
        const totalTime = hours * 3600 + minutes * 60 + seconds;
        if (totalTime <= 0) return;  //check if valid time
        if (!isMuted) {
            playMusic(selectedSong);
        }
        setSecondsLeft(totalTime);
        setBrewDuration(totalTime);
        setEndTime(Date.now() + totalTime * 1000);
        setIsBrewing(true);

    };

    const saveSession = async (completed) => {
        //session => server
        const response = await fetch('/api/sessions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
            },
            body: JSON.stringify({ duration: brewDuration, completed: completed }),
        });
        const data = await response.json();
        if (!response.ok) {
            setToast({ open: true, message: 'Could not save your session.' });
            return;
        }
        setBeans(data.beans);
        if (completed) {
            setToast({
                open: true,
                message: `Your affogato is ready! +${data.beansEarned} beans`,
            });
        }
    };
    //plays select song
    const playMusic = (trackId) => {
        const song = tracks.find((track) => track.id === trackId);
        audioRef.current.src = song.file; 
        audioRef.current.play();
    }
    const stopMusic = () => {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    }

    const handleComplete = async() => {
        setIsBrewing(false);
        //reward: plus 10 beans per study hr 
        // setBeans((bean) => bean + Math.floor((brewDuration/3600)*10));
        saveSession(true);
        stopMusic();

    };
    const handleGiveUp = () => {
        setIsBrewing(false);
        setSecondsLeft(0);
        setEndTime(null);
        saveSession(false);
        stopMusic();
    };

    useEffect(()=> {
        if (!isBrewing) {
            return;
        }
        const timerId = setInterval(() => {
            const timeLeft = endTime - Date.now();
            const secRemaining = Math.round(timeLeft/1000);

            if (secRemaining <= 0) {    
                setSecondsLeft(0);
                handleComplete();
            }
            else {
                setSecondsLeft(secRemaining);
            }
        }, 1000) //repeats every second
        return () => { //cleanup
            clearInterval(timerId);
        }
    }, [isBrewing, endTime]); //runs again when these values change

    useEffect(() => {
        const music = new Audio();
        music.loop = true;
        music.volume = 1.0;
        audioRef.current = music;
        return () => {
            music.pause();
        }
    }, [])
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
    <Typography sx = {{ fontFamily: "Nunito", color: "#A2663C"}}> {isBrewing ? "Brewing..." : "Start brewing today!"} </Typography>
    <Box
        component="img"
        src="/cup.png"
        alt="Cup of coffee"
        sx={{ width: '280px', maxWidth: '80%' }}
    />
    {/*choosing songs to play*/}
    <Select
        size="small"                                  
        value = {selectedSong}                          
        onChange = {(event) => setSelectedSong(event.target.value)}  
        sx = {{ 
            minWidth: '140px'
        }}                   
        disabled = {isBrewing}
    >
    {/* one menu choice for each song in list */}
    {tracks.map((song) => (
        <MenuItem key={song.id} value={song.id}>  
            {song.label}                         
        </MenuItem>
    ))}
    </Select>
    {/*Timer inputs: hidden when brewing*/}
    {!isBrewing && (
        <Box sx = {{
            display:'flex',
            gap: '12px',
            marginTop: '16px',
        }}>
            <TextField
                label = "Hours"
                size = "small"
                value = {hours}
                onChange = {(event) => {
                    setHours(Number(event.target.value.replace(/\D/g, '')))
                }}
                slotProps = {{htmlInput: {inputMode: 'numeric', pattern: '[0-9]*'}}}
                sx = {{width: '90px'}}
                disabled = {isBrewing}
            >
            </TextField>
            <TextField
                label = "Minutes"
                size = "small"
                value = {minutes}
                onChange = {(event) => {
                    setMinutes(Number(event.target.value.replace(/\D/g, '')))
                }}
                slotProps = {{htmlInput: {inputMode: 'numeric', pattern: '[0-9]*'}}}
                sx = {{width: '90px'}}
                disabled = {isBrewing}
            >
            </TextField>
            <TextField
                label = "Seconds"
                size = "small"
                value = {seconds}
                onChange = {(event) => {
                    setSeconds(Number(event.target.value.replace(/\D/g, '')))
                }}
                slotProps = {{htmlInput: {inputMode: 'numeric', pattern: '[0-9]*'}}}
                sx = {{width: '90px'}}
                disabled = {isBrewing}
            >
            </TextField>
        </Box>
    )}
    {isBrewing ? ( //Brewing => show countdown
        <Box sx = {{textAlign: 'center'}}>
            <Typography
                variant = "h3"
                sx = {{ fontFamily: "Nunito", color: "#3F1D0E", marginTop: '16px' }}
            >
                {formatTime(secondsLeft)}
            </Typography>
            <Button onClick={handleGiveUp} sx = {{ marginTop: '8px', color: '#916F5C' }}>
                Trash
            </Button>
        </Box>
    ) : ( //Not brewing
        <div>
            {/* <Box sx = {{ 
                display: 'flex', 
                gap: '12px', 
                marginTop: '16px' 
                }}>
            </Box> */}
            <Button
                variant="contained"
                onClick={handleBrew}
                sx={{ marginTop: '12px', backgroundColor: '#916F5C' }}
            > Brew
            </Button>
        </div>
    )}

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
        <PetsIcon />
        <Typography fontWeight = "bold"> {beans} beans</Typography>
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
    > <LogoutIcon/>  Logout
    </Button>
    {/*rewards notif*/}
    <Snackbar
        open = {toast.open}
        autoHideDuration = {4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
        <Alert
        icon = {<PetsIcon fontSize = "inherit" />}
        onClose = {() => setToast({ ...toast, open: false })}
        sx={{
            bgcolor: '#916F5C',
            color: '#FFFFFF',
            fontFamily: 'Nunito',
            fontWeight: 'bold',
            borderRadius: '20px',
            boxShadow: '0 4px 12px rgba(63, 29, 14, 0.25)',
            '& .MuiAlert-icon': { color: '#E6E2D7' },
        }}
    >
        {toast.message}
    </Alert>


    </Snackbar>
  </Box>
 
);
}