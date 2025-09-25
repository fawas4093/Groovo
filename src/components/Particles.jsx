import { useEffect, useRef } from "react";
import { Renderer, Camera, Geometry, Program, Mesh } from "ogl";

import "./Particles.css";

const defaultColors = ['#ff9a8d', '#ff6a88', '#ff99a9'];

const hexToRgb = (hex) => {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const int = parseInt(hex, 16);
  return [
    ((int >> 16) & 255) / 255,
    ((int >> 8) & 255) / 255,
    (int & 255) / 255,
  ];
};

// ✅ Corrected vertex shader (with required uniforms for OGL)
const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec3 random;

  uniform float uTime;
  uniform float uSize;
  uniform float uSpread;
  uniform float uSpeed;
  uniform float uHoverX;
  uniform float uHoverY;
  uniform float uHoverStrength;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;

  varying vec3 vRandom;

  void main() {
    vec3 pos = position;

    pos.x += sin(uTime * uSpeed + random.x * 10.0) * 0.2;
    pos.y += cos(uTime * uSpeed + random.y * 10.0) * 0.2;

    pos.x += uHoverX * uHoverStrength;
    pos.y += uHoverY * uHoverStrength;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize;
    vRandom = random;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  varying vec3 vRandom;
  uniform vec3 uColor;
  uniform float uAlpha;

  void main() {
    float dist = length(gl_PointCoord.xy - 0.5);
    if (dist > 0.5) discard;

    gl_FragColor = vec4(uColor * vRandom, uAlpha);
  }
`;

const Particles = ({
  particleCount = 200,
  particleSpread = 10,
  speed = 0.1,
  particleColors = defaultColors,
  moveParticlesOnHover = false, // Ensure this is false
  particleHoverFactor = 0, // Set to 0 to completely disable hover effect
  alphaParticles = true,
  particleBaseSize = 120,
  sizeRandomness = 1.2,
  cameraDistance = 20,
  disableRotation = false,
  className
}) => {
  const containerRef = useRef(null);
  
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Renderer
    const renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio, 2)
    });
    const gl = renderer.gl;
    containerRef.current.appendChild(gl.canvas);

    // Camera
    const camera = new Camera(gl, {
      fov: 45,
      near: 0.1,
      far: 100
    });
    camera.position.z = cameraDistance;

    // Geometry data
    const positions = new Float32Array(particleCount * 3);
    const randoms = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * particleSpread;
      positions[i * 3 + 1] = (Math.random() - 0.5) * particleSpread;
      positions[i * 3 + 2] = (Math.random() - 0.5) * particleSpread;

      randoms[i * 3] = Math.random();
      randoms[i * 3 + 1] = Math.random();
      randoms[i * 3 + 2] = Math.random();
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: positions },
      random: { size: 3, data: randoms }
    });

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: particleBaseSize },
        uSpread: { value: particleSpread },
        uSpeed: { value: speed },
        uHoverX: { value: 0 },
        uHoverY: { value: 0 },
        uHoverStrength: { value: 0 },
        uColor: { value: hexToRgb(particleColors?.[0] || defaultColors[0]) },
        uAlpha: { value: alphaParticles ? 0.5 : 1.0 }
      },
      transparent: true,
      depthTest: false
    });

    const mesh = new Mesh(gl, { geometry, program });

    // Handle resize
    const resize = () => {
      renderer.setSize(
        containerRef.current.clientWidth,
        containerRef.current.clientHeight
      );
      camera.perspective({
        aspect: gl.canvas.width / gl.canvas.height
      });
    };
    window.addEventListener("resize", resize);
    resize();

    // Render loop
    let rafId;
    const animate = (t) => {
      program.uniforms.uTime.value = t * 0.001 * speed;
      
      if (!disableRotation) {
        mesh.rotation.y += 0.001;
        mesh.rotation.x += 0.0005;
      }
      
      renderer.render({ scene: mesh, camera });
      rafId = requestAnimationFrame(animate);
    };
    
    animate(0);
    
    // Cleanup
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);

      if (renderer.gl && renderer.gl.canvas.parentNode) {
        renderer.gl.canvas.parentNode.removeChild(renderer.gl.canvas);
      }

      // Cleanup GL resources
      if (geometry) {
        Object.values(geometry.attributes).forEach((attr) => {
          if (attr.buffer) gl.deleteBuffer(attr.buffer);
        });
      }
      if (program) {
        if (program.vertex) gl.deleteShader(program.vertex);
        if (program.fragment) gl.deleteShader(program.fragment);
        if (program.program) gl.deleteProgram(program.program);
      }
    };
  }, [
    particleCount,
    particleSpread,
    speed,
    alphaParticles,
    particleBaseSize,
    sizeRandomness,
    cameraDistance,
    disableRotation,
    particleColors
  ]);

  return <div ref={containerRef} className={`particles-container ${className}`} />;
};

export default Particles;
