// App.jsx
import './App.css';
import MusicPlayer from './components/MusicPlayer';
import Particles from './components/Particles'; // ✅ updated path
import Footer from './components/Footer'; 

const App = () => {
  return (
    <div style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
      {/* Background Particles */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
        }}
      >
        <Particles
          particleColors={['#ff6b6bff', '#feca57ff', '#48dbfbff']}
          particleCount={200}
          particleSpread={10}
          speed={0.15}
          particleBaseSize={80}
          moveParticlesOnHover={true}
          alphaParticles={false}
          disableRotation={false}
        />
      </div>

      {/* Foreground Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <MusicPlayer />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default App;
