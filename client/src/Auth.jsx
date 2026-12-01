import React, { useState, useEffect } from 'react';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';

import PropTypes from 'prop-types';
import './Auth.css';
//login or signup
export default function Auth({onLogin}) {
    const[mode, setMode] = useState('login');
    const[username, setUsername] = useState('');
    const[password, setPassword] = useState('');
    const[errors, setErrors] = useState({});
    const[loading, setLoading] = useState(false);
    const[toast,setToast] = useState({open: false, message: ''});

    //switch from login to signup n vice versa => clear errors n password
    useEffect(() => {
        setErrors({});
        setPassword('');
    }, [mode]);

    const handleSubmit = async(event) => {
        event.preventDefault();
        setErrors({});
        setLoading(true);
        try {
            if (mode === 'signup') {
                //send new user sign up to backend 
                const signUpRes = await fetch('/api/signup', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                });
                const signUpData = await signUpRes.json();
                if (!signUpRes.ok) {
                    throw new Error(signUpData.message);
                }
                //signup success
                setToast({
                    open: true,
                    message: 'Account created successfully!'
                });
            }
            //when setMode=== 'login' or after signup succeeds
            //sends inputted user login info to backend to check
            const loginRes = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const loginData = await loginRes.json();
                if (!loginRes.ok) {
                    throw new Error(loginData.message);
                }
            //login success
            onLogin(loginData.loginToken, loginData.username, loginData.beans);
            }
        
        catch(err){
            setErrors({form: err.message});
        }
        finally {
            setLoading(false);
        }
    }
        
    return (
        <Box sx = {{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            bgcolor: '#A2663C'
        }}>
        
        <Paper sx = {{
            width: '100%',
            maxWidth: '360px',
            padding: '32px',
            bgcolor: '#E4CDB0'
        }}>
        <Typography
            variant= "h2"
            component = "div"
            sx = {{flexGrow: 1, textAlign: 'center', fontFamily: "Nunito", color: "#3F1D0E"}}
        >   affoGATO
        </Typography>
        
        <Typography align="center">
        {/* subtitle that changes with mode */}
        {mode === 'login' ? 'Welcome back!' : 'Create your account'}
        </Typography>

        <form onSubmit={handleSubmit}>
        <TextField
          label = "Username"
          fullWidth
          margin = "normal"
          value = {username}
          onChange={(event) => setUsername(event.target.value)}
          error={Boolean(errors.username)}
          helperText={errors.username}
        />
        <TextField
          label = "Password"
          type = "password"
          fullWidth
          margin = "normal"
          value = {password}
          onChange = {(event) => setPassword(event.target.value)}
          error={Boolean(errors.password)}
          helperText={errors.password}
        />

        {/* server error */}
        {errors.form && (
        <Typography color = "error">
            {errors.form}
        </Typography>
        )}

        <Button
          type = "submit"
          variant = "contained"
          fullWidth
          disabled = {loading} //disables button when loading => prevent user from sending another request while one is alr loading
          sx = {{
            bgcolor: '#3F1D0E'
          }}
        >
        {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
        </Button>
        </form>
        {/*button to switch from login to signup n vice versa*/}
        <Button
        fullWidth
        onClick = {() => setMode(mode === 'login' ? 'signup' : 'login')}
        style = {{color: "#3E2416"}}
        >
        {mode === 'login' ? 'New here? Sign up' : 'Have an account? Log in'}
      </Button>

        </Paper>
        <Snackbar
            open={toast.open}
            autoHideDuration={3000}
            onClose={() => setToast({ ...toast, open: false })}
            message={toast.message}
        />
        </Box>
    )

}
