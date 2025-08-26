import React, { useState } from 'react';
import {
  Container,
  Tabs,
  Tab,
  Box,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Typography,
  IconButton,
  Stack,
  Alert
} from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';

function Login({ onLogin }) {
  const [tab, setTab] = useState(0);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");

  // Mock users (simulate DB / API)
  const users = [
    { role: "showroom-manager", username: "showroom", password: "showroom123" },
    { role: "admin", username: "admin", password: "admin123" },
  ];

  // Update form data dynamically
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle login
  const handleLogin = (e) => {
    e.preventDefault();
    const { username, password } = formData;

    // const user = users.find(
    //   (u) => u.username === username && u.password === password && u.role === role
    // );
    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (user) {
      setError("");
      // Call the onLogin function passed from parent component
      if (onLogin) {
        onLogin(user);
      } else {
        alert(`Login successful! Welcome : ${user.username}`);
      }
    } else {
      setError("Invalid credentials. Try showroom/showroom123 or admin/admin123");
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5, p: 4, boxShadow: 3, borderRadius: 2 }}>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="fullWidth"
        sx={{ mb: 3 }}
      >
        <Tab label="Login" />
        <Tab label="Register" />
      </Tabs>

      {tab === 0 && (
        <Box component="form" onSubmit={handleLogin}>
          <Typography align="center" gutterBottom>
            Sign in with:
          </Typography>
          <Stack direction="row" justifyContent="center" spacing={2} mb={2}>
            <IconButton><FacebookIcon color="primary" /></IconButton>
            <IconButton><TwitterIcon color="primary" /></IconButton>
            <IconButton><GoogleIcon color="primary" /></IconButton>
            <IconButton><GitHubIcon color="primary" /></IconButton>
          </Stack>
          <Typography align="center" sx={{ mb: 2 }}>or:</Typography>





          {/* Username */}
          <TextField
            fullWidth
            label="Username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            margin="normal"
            required
          />

          {/* Password */}
          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            margin="normal"
            required
          />

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box display="flex" justifyContent="space-between" alignItems="center" my={2}>
            <FormControlLabel control={<Checkbox />} label="Remember me" />
            <Button variant="text" size="small">Forgot password?</Button>
          </Box>

          <Button
            fullWidth
            variant="contained"
            type="submit"
            sx={{ mb: 2 }}
          >
            Sign in
          </Button>

          <Typography align="center">
            Not a member? <Button variant="text" size="small" onClick={() => setTab(1)}>Register</Button>
          </Typography>

          {/* Demo Credentials Info */}
          <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="subtitle2" align="center" gutterBottom>
              Demo Credentials:
            </Typography>
            <Typography variant="body2" align="center">
              Showroom Manager: showroom / showroom123
            </Typography>
            <Typography variant="body2" align="center">
              Admin: admin / admin123
            </Typography>
          </Box>
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <Typography align="center" gutterBottom>
            Sign up with:
          </Typography>
          <Stack direction="row" justifyContent="center" spacing={2} mb={2}>
            <IconButton><FacebookIcon color="primary" /></IconButton>
            <IconButton><TwitterIcon color="primary" /></IconButton>
            <IconButton><GoogleIcon color="primary" /></IconButton>
            <IconButton><GitHubIcon color="primary" /></IconButton>
          </Stack>
          <Typography align="center" sx={{ mb: 2 }}>or:</Typography>
          <TextField fullWidth label="Name" margin="normal" />
          <TextField fullWidth label="Username" margin="normal" />
          <TextField fullWidth label="Email" type="email" margin="normal" />
          <TextField fullWidth label="Password" type="password" margin="normal" />
          <Box display="flex" justifyContent="center" my={2}>
            <FormControlLabel control={<Checkbox />} label="I have read and agree to the terms" />
          </Box>
          <Button fullWidth variant="contained">Sign up</Button>
        </Box>
      )}
    </Container>
  );
}

export default Login;

