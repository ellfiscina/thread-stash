'use client';
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  typography: {
    fontFamily: 'var(--font-roboto)',
  },
  palette: {
    primary: {
      main: '#e0b0ff',
    },
    secondary: {
      main: '#d0ffb0',
    },
  },
});

export default theme;
