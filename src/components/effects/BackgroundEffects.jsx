// ============================================================================
// COMPONENTS/EFFECTS/BACKGROUNDEFFECTS.JSX
// Mind-Blowing Tech Background with All Effects
// ============================================================================

import React, { useEffect, useRef } from 'react';

const BackgroundEffects = () => {
  const canvasRef = useRef(null);
  const rainContainerRef = useRef(null);
  const dataBlocksRef = useRef(null);
  const hexContainerRef = useRef(null);
  const circuitSvgRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 100;

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.opacity = Math.random() * 0.5 + 0.2;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(168, 85, 247, ${this.opacity})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    function connectParticles() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${0.2 * (1 - dist / 150)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      connectParticles();
      requestAnimationFrame(animate);
    }

    animate();

    // Generate Digital Rain
    const rainContainer = rainContainerRef.current;
    if (rainContainer) {
      for (let i = 0; i < 30; i++) {
        const rain = document.createElement('div');
        rain.className = 'rain-column';
        rain.style.left = `${Math.random() * 100}%`;
        rain.style.animationDuration = `${Math.random() * 3 + 2}s`;
        rain.style.animationDelay = `${Math.random() * 5}s`;
        rainContainer.appendChild(rain);
      }
    }

    // Generate Data Blocks
    const blocksContainer = dataBlocksRef.current;
    if (blocksContainer) {
      for (let i = 0; i < 8; i++) {
        const block = document.createElement('div');
        block.className = 'data-block';
        block.style.left = `${Math.random() * 90}%`;
        block.style.top = `${Math.random() * 90}%`;
        block.style.animationDelay = `${Math.random() * 5}s`;
        block.style.animationDuration = `${15 + Math.random() * 10}s`;
        blocksContainer.appendChild(block);
      }
    }

    // Generate Hexagons
    const hexContainer = hexContainerRef.current;
    if (hexContainer) {
      for (let i = 0; i < 15; i++) {
        const hex = document.createElement('div');
        hex.className = 'hexagon';
        hex.style.left = `${Math.random() * 90}%`;
        hex.style.top = `${Math.random() * 90}%`;
        hex.style.animationDelay = `${Math.random() * 4}s`;
        hexContainer.appendChild(hex);
      }
    }

    // In BackgroundEffects.jsx, find this section and replace:

// Generate Circuit Paths
const circuitSvg = circuitSvgRef.current;
if (circuitSvg) {
  circuitSvg.setAttribute('width', '100%');
  circuitSvg.setAttribute('height', '100%');

  for (let i = 0; i < 10; i++) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    // FIX: Remove % from coordinates
    const x1 = Math.random() * window.innerWidth;
    const y1 = Math.random() * window.innerHeight;
    const x2 = Math.random() * window.innerWidth;
    const y2 = Math.random() * window.innerHeight;

    path.setAttribute('d', `M ${x1} ${y1} L ${x2} ${y2}`); // No % here
    path.setAttribute('class', 'circuit-path');
    path.style.animationDelay = `${Math.random() * 3}s`;
    circuitSvg.appendChild(path);
  }
}

    // Resize handler
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      // Cleanup generated elements
      if (rainContainer) rainContainer.innerHTML = '';
      if (blocksContainer) blocksContainer.innerHTML = '';
      if (hexContainer) hexContainer.innerHTML = '';
      if (circuitSvg) circuitSvg.innerHTML = '';
    };
  }, []);

  return (
    <div className="blockchain-bg">
      <div className="neural-grid"></div>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <div className="orb orb-3"></div>
      
      <canvas id="particleCanvas" ref={canvasRef}></canvas>

      {/* Digital Rain */}
      <div className="digital-rain" ref={rainContainerRef}></div>

      {/* Data Blocks */}
      <div ref={dataBlocksRef}></div>

      {/* Hexagon Network */}
      <div className="hex-network" ref={hexContainerRef}></div>

      {/* Circuit Paths SVG */}
      <svg 
        ref={circuitSvgRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1
        }}
      ></svg>
      
      <div className="central-node">
        <div className="node-core"></div>
        <div className="node-ring" style={{ animationDelay: '0s' }}></div>
        <div className="node-ring" style={{ animationDelay: '1s' }}></div>
        <div className="node-ring" style={{ animationDelay: '2s' }}></div>
      </div>
    </div>
  );
};

export default BackgroundEffects;