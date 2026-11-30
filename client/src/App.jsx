import { useState, useEffect} from 'react'
import Auth from './Auth.jsx';
import './App.css';
import Home from './Home.jsx';

export default function App() {
  const[username, setUsername] = useState('');
  const[token, setToken] = useState(null);
  const[checking, setChecking] = useState(true); //prevents login form from switching to n from logged-in view and login view before we verify user token
  const[beans, setBeans] = useState(0);
  useEffect(() => {
    //checks if a saved token is still valid and logs the user in if it is
    const verify = async() => {
      const savedToken = localStorage.getItem('token'); //savedToken from user's browser
      try {
        if (!savedToken) {
          setChecking(false);
        return;
        }
        //send savedToken(from browser) to server to check if valid
        const res = await fetch('/api/me', {
                    method: 'GET',
                    headers: {
                        Authorization: 'Bearer ' + savedToken
                    },
        });
      
        if (res.ok) { //server accepted savedToken
          const data = await res.json();
          setToken(savedToken);
          setUsername(data.username);
          setBeans(data.beans);
        }
        else { //res.ok == false; rejected token
          localStorage.removeItem('token');
        }

      }
      catch(err){
        console.error(err);
      }
      finally {
        setChecking(false);
      } 
    }
    verify();
  }, []); //[] to run once per pg load

  const handleLogin = (token, username, beans) => {
    localStorage.setItem('token', token); //save to localStorage
    setToken(token);
    setUsername(username);
    setBeans(beans);
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUsername("");
  }

  //1st case: still loading
  if (checking) {
    return <div>Loading...</div>
  }
  //2nd case: not logged in
  if (!token) { 
    return <Auth onLogin = {handleLogin}/>
  }
  //3rd case: logged in screen
  return (
   <Home username = {username} token = {token} initialBeans = {beans} onLogout = {handleLogout}/>
  )
}
