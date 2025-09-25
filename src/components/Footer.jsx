import React from 'react';
import './Footer.css'; // optional, if you want custom styles

const Footer = () => {
  return (
    <footer style={{
      width: '100%',
      padding: '20px 0',
      textAlign: 'center',
        // dark background
      color: '#fff',             // white text
      position: 'fixed',         // stick to bottom
      bottom: 0,
      left: 0,
      zIndex: 10
    }}>
      Developed and Designed by <strong>Fawas</strong>
    </footer>
  );
};

export default Footer;
