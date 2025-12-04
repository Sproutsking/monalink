// ============================================================================
// COMPONENTS/EFFECTS/BACKGROUNDEFFECTS.JSX
// ============================================================================

import React, { useEffect, useRef } from 'react';

const BackgroundEffects = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    // Particle canvas animation
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 50;

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2;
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
        ctx.fillStyle = 'rgba(139, 92, 246, 0.5)';
        ctx.fill();
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(particle => {
        particle.update();
        particle.draw();
      });
      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="blockchain-bg">
      <div className="neural-grid"></div>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <div className="orb orb-3"></div>
      <canvas id="particleCanvas" ref={canvasRef}></canvas>

      {/* <!-- Digital Rain --> */}
      <div class="digital-rain" id="rainContainer"></div>

      {/* <!-- Data Blocks --> */}
      <div id="dataBlocksContainer"></div>

      {/* <!-- Hexagon Network --> */}
      <div class="hex-network" id="hexContainer"></div>
      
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