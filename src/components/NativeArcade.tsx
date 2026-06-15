/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Award, Zap, Shield, Volume2, Flame } from "lucide-react";

interface NativeArcadeProps {
  gameId: string;
  gameTitle: string;
  nativeGameId: string;
  onSaveScore: (score: number) => void;
}

export default function NativeArcade({ gameId, gameTitle, nativeGameId, onSaveScore }: NativeArcadeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const requestRef = useRef<number | null>(null);

  // States for active keyboard presses
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // Load previous highscore
  useEffect(() => {
    const saved = localStorage.getItem(`best_score_${gameId}`);
    if (saved) {
      setBestScore(parseInt(saved, 10));
    }
    setScore(0);
    setIsPlaying(false);
    setGameOver(false);
    setUnlockedAchievements([]);

    // Cancel animation loop if any is running
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
  }, [gameId]);

  // Handle keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling when playing inside iframe-like experience
      if (isPlaying && ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      keysPressed.current[e.code] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isPlaying]);

  // Main Canvas game Loop
  useEffect(() => {
    if (!isPlaying || gameOver) {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set high-DPI scaling
    const dpr = window.devicePixelRatio || 1;
    const width = 800;
    const height = 450;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Dynamic Variables based on general games
    let localScore = 0;
    let frames = 0;

    // --- GAME SPECIFIC STATES ---

    // 1. Runner State (Subway Surfers, Temple Run)
    let playerY = height - 80;
    let playerYVelocity = 0;
    let isGrounded = true;
    let lane = 1; // 0: Left, 1: Middle, 2: Right
    let slideTimer = 0;
    const runnerHurdles: { x: number; lane: number; type: "jump" | "slide"; width: number; height: number }[] = [];

    // 2. Bike State (Moto X3M, Hill Climb)
    let bikeX = 150;
    let bikeY = height - 120;
    let bikeVelocityY = 0;
    let bikeRotation = 0; // In radians
    let bikeSpeed = 0;
    let bikeAirTime = 0;
    let doneFlips = 0;
    const terrainPoints: { x: number; y: number }[] = [];
    for (let i = 0; i <= 200; i++) {
      terrainPoints.push({
        x: i * 40,
        y: height - 60 - Math.sin(i * 0.15) * 40 - Math.cos(i * 0.08) * 20,
      });
    }

    // 3. Rhythm State (Geometry Dash, Jetpack)
    let rhythmPlayerY = height - 90;
    let rhythmVelocityY = 0;
    let rhythmGrounded = true;
    let jetpackMode = nativeGameId === "rhythm-jump" ? false : true;
    const rhythmSpikes: { x: number; y: number; width: number; height: number }[] = [];

    // 4. Fruit State (Fruit Ninja)
    const fruitList: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      sliced: boolean;
      size: number;
      color: string;
      label: string;
      isBomb: boolean;
    }[] = [];
    const swipeTrail: { x: number; y: number; life: number }[] = [];
    let sliceCombo = 0;

    // 5. Swing State (Stickman Hook)
    let stickX = 100;
    let stickY = 200;
    let stickVx = 3;
    let stickVy = 0;
    let isHooked = false;
    let activePegIndex = -1;
    let stringLength = 120;
    const swingPegs = [
      { x: 180, y: 100 },
      { x: 340, y: 80 },
      { x: 500, y: 120 },
      { x: 660, y: 90 },
      { x: 820, y: 100 },
      { x: 980, y: 80 },
    ];

    // 6. Slingshot State (Angry Birds)
    let birdX = 120;
    let birdY = 320;
    let birdVx = 0;
    let birdVy = 0;
    let dragStartX = 120;
    let dragStartY = 320;
    let isDragged = false;
    let isFired = false;
    const structuralBlocks: { x: number; y: number; w: number; h: number; hp: number; material: string }[] = [
      { x: 550, y: 300, w: 20, h: 80, hp: 20, material: "wood" },
      { x: 630, y: 300, w: 20, h: 80, hp: 20, material: "wood" },
      { x: 550, y: 200, w: 100, h: 20, hp: 30, material: "stone" },
      { x: 590, y: 120, w: 20, h: 80, hp: 15, material: "glass" },
    ];
    let pigs = [
      { x: 590, y: 260, r: 15, alive: true },
      { x: 590, y: 80, r: 12, alive: true },
    ];

    // Mouse Listeners for Fruit Ninja & Slingshot
    let mouseX = 0;
    let mouseY = 0;
    let isMouseDown = false;

    const handleCanvasMouseDown = (e: MouseEvent) => {
      isMouseDown = true;
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const scaleY = height / rect.height;
      mouseX = (e.clientX - rect.left) * scaleX;
      mouseY = (e.clientY - rect.top) * scaleY;

      if (nativeGameId === "physics-slingshot" && !isFired) {
        const dist = Math.hypot(mouseX - birdX, mouseY - birdY);
        if (dist < 40) {
          isDragged = true;
          dragStartX = birdX;
          dragStartY = birdY;
        }
      }

      if (nativeGameId === "swing-physics" && !isHooked) {
        let nearestIdx = -1;
        let minDist = 99999;
        swingPegs.forEach((peg, index) => {
          const dist = Math.hypot(stickX - peg.x, stickY - peg.y);
          if (dist < minDist && dist < 170) {
            minDist = dist;
            nearestIdx = index;
          }
        });

        if (nearestIdx !== -1) {
          isHooked = true;
          activePegIndex = nearestIdx;
          stringLength = Math.hypot(stickX - swingPegs[nearestIdx].x, stickY - swingPegs[nearestIdx].y);
        }
      }
    };

    const handleCanvasMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const scaleY = height / rect.height;
      mouseX = (e.clientX - rect.left) * scaleX;
      mouseY = (e.clientY - rect.top) * scaleY;

      if (isMouseDown) {
        if (nativeGameId === "fruit-slice") {
          swipeTrail.push({ x: mouseX, y: mouseY, life: 10 });
        }
        if (nativeGameId === "physics-slingshot" && isDragged) {
          const dist = Math.hypot(mouseX - dragStartX, mouseY - dragStartY);
          if (dist > 100) {
            const angle = Math.atan2(mouseY - dragStartY, mouseX - dragStartX);
            birdX = dragStartX + Math.cos(angle) * 100;
            birdY = dragStartY + Math.sin(angle) * 100;
          } else {
            birdX = mouseX;
            birdY = mouseY;
          }
        }
      }
    };

    const handleCanvasMouseUp = () => {
      isMouseDown = false;
      if (nativeGameId === "physics-slingshot" && isDragged) {
        isDragged = false;
        isFired = true;
        birdVx = (dragStartX - birdX) * 0.15;
        birdVy = (dragStartY - birdY) * 0.15;
      }
      if (nativeGameId === "swing-physics") {
        isHooked = false;
        activePegIndex = -1;
      }
    };

    canvas.addEventListener("mousedown", handleCanvasMouseDown);
    canvas.addEventListener("mousemove", handleCanvasMouseMove);
    window.addEventListener("mouseup", handleCanvasMouseUp);

    // Achievements check
    const triggerGameOver = (finalScore: number) => {
      setGameOver(true);
      if (finalScore > bestScore) {
        setBestScore(finalScore);
        localStorage.setItem(`best_score_${gameId}`, finalScore.toString());
      }
      onSaveScore(finalScore);
    };

    const renderLoop = () => {
      frames++;
      ctx.clearRect(0, 0, width, height);

      // Draw starry ambient futuristic background
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, "#0a0a14");
      grad.addColorStop(1, "#111126");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Grid background
      ctx.strokeStyle = "rgba(40, 50, 100, 0.15)";
      ctx.lineWidth = 1;
      for (let x = frames % 40; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // --- GAME 1: RUNNER (Subway Surfers, Temple Run) ---
      if (nativeGameId === "runner-gold") {
        // Handle input lane changes
        if (keysPressed.current["ArrowLeft"] || keysPressed.current["KeyA"]) {
          if (lane > 0) {
            lane--;
            localScore += 5;
          }
          keysPressed.current["ArrowLeft"] = false;
          keysPressed.current["KeyA"] = false;
        }
        if (keysPressed.current["ArrowRight"] || keysPressed.current["KeyD"]) {
          if (lane < 2) {
            lane++;
            localScore += 5;
          }
          keysPressed.current["ArrowRight"] = false;
          keysPressed.current["KeyD"] = false;
        }

        // Jump and slide
        if (isGrounded && (keysPressed.current["ArrowUp"] || keysPressed.current["KeyW"] || keysPressed.current["Space"])) {
          playerYVelocity = -12;
          isGrounded = false;
        }
        if (isGrounded && (keysPressed.current["ArrowDown"] || keysPressed.current["KeyS"])) {
          slideTimer = 25;
        }

        // Update physics
        if (!isGrounded) {
          playerYVelocity += 0.5; // Gravity
          playerY += playerYVelocity;
          if (playerY >= height - 80) {
            playerY = height - 80;
            playerYVelocity = 0;
            isGrounded = true;
          }
        }

        if (slideTimer > 0) slideTimer--;

        // Progressively increase score
        if (frames % 5 === 0) localScore += 1;

        // Spawn obstacles
        if (frames % 65 === 0) {
          const hurdleLane = Math.floor(Math.random() * 3);
          const type = Math.random() > 0.5 ? "jump" : "slide";
          runnerHurdles.push({
            x: width,
            lane: hurdleLane,
            type,
            width: 30,
            height: type === "jump" ? 45 : 25,
          });
        }

        // Move road track markings (3D perspective illusion)
        ctx.fillStyle = "#1e1e38";
        ctx.beginPath();
        ctx.moveTo(width / 2 - 10, 100);
        ctx.lineTo(width / 2 + 10, 100);
        ctx.lineTo(width - 50, height - 40);
        ctx.lineTo(50, height - 40);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#5a5af2";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(width / 2 - 10, 100);
        ctx.lineTo(50, height - 40);
        ctx.moveTo(width / 2 + 10, 100);
        ctx.lineTo(width - 50, height - 40);
        ctx.stroke();

        // Lanes visual markers
        const laneCenterX = [width * 0.25, width * 0.5, width * 0.75];

        // Draw hurdles
        for (let i = runnerHurdles.length - 1; i >= 0; i--) {
          const h = runnerHurdles[i];
          h.x -= 6 + Math.log(localScore + 10) * 0.5; // Acceleration over time

          const hx = laneCenterX[h.lane] + (h.x - width / 2) * 0.5;
          const hy = height - 55 - (h.type === "jump" ? 0 : 20);

          ctx.fillStyle = h.type === "jump" ? "#ff4141" : "#ffe600";
          ctx.beginPath();
          if (h.type === "jump") {
            // Barrier
            ctx.rect(hx - h.width / 2, hy - h.height, h.width, h.height);
          } else {
            // Low tunnel
            ctx.rect(hx - h.width / 2, hy, h.width, h.height);
          }
          ctx.fill();

          // Obstacle glow border
          ctx.strokeStyle = h.type === "jump" ? "#ff1a1a" : "#f1c40f";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Collision detection
          if (h.lane === lane && h.x > 180 && h.x < 240) {
            const playerTop = playerY - (slideTimer > 0 ? 15 : 45);
            const playerBottom = playerY;
            const barrierTop = hy - (h.type === "jump" ? h.height : 0);
            const barrierBottom = hy + h.height;

            if (h.type === "jump" && playerBottom >= barrierTop) {
              triggerGameOver(localScore);
            }
            if (h.type === "slide" && playerTop <= barrierBottom && slideTimer === 0) {
              triggerGameOver(localScore);
            }
          }

          if (h.x + 50 < 0) {
            runnerHurdles.splice(i, 1);
          }
        }

        // Draw Player
        const px = laneCenterX[lane];
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#00f0ff";
        ctx.fillStyle = "#00f0ff";

        ctx.beginPath();
        if (slideTimer > 0) {
          // Slide pose
          ctx.ellipse(px, playerY - 15, 20, 12, 0, 0, Math.PI * 2);
        } else {
          // Standing sphere
          ctx.arc(px, playerY - 35, 18, 0, Math.PI * 2);
          ctx.rect(px - 10, playerY - 20, 20, 20);
        }
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }

      // --- GAME 2: BIKE PHYSICS (Moto X3M, Hill Climb, Traffic Rider) ---
      else if (nativeGameId === "bike-physics") {
        if (keysPressed.current["ArrowRight"] || keysPressed.current["KeyD"]) {
          bikeSpeed = Math.min(bikeSpeed + 0.18, 5.5);
        } else if (keysPressed.current["ArrowLeft"] || keysPressed.current["KeyA"]) {
          bikeSpeed = Math.max(bikeSpeed - 0.22, -2);
        } else {
          bikeSpeed *= 0.96;
        }

        // Tilt controls in the air
        if (bikeY < height - 100) {
          bikeAirTime++;
          if (keysPressed.current["ArrowRight"] || keysPressed.current["KeyD"]) {
            bikeRotation += 0.055;
          }
          if (keysPressed.current["ArrowLeft"] || keysPressed.current["KeyA"]) {
            bikeRotation -= 0.055;
          }
          // Flipping detection
          if (Math.abs(bikeRotation) > (doneFlips + 1) * Math.PI * 2) {
            doneFlips++;
            localScore += 500; // Flip score bonus!
            unlockedAchievements.push("Backflip perform!");
          }
        } else {
          bikeAirTime = 0;
          doneFlips = 0;
          // Slowly align rotation back to ground level
          bikeRotation = bikeRotation * 0.8 + 0 * 0.2;
        }

        // Update Position
        bikeX += bikeSpeed;
        bikeVelocityY += 0.4; // Gravity
        bikeY += bikeVelocityY;

        // Ground lock collision
        const terrainYAtX = height - 100 - Math.sin(bikeX * 0.005) * 60;
        if (bikeY >= terrainYAtX) {
          bikeY = terrainYAtX;
          bikeVelocityY = 0;
        }

        // Map movement illusion
        localScore += Math.max(0, Math.floor(bikeSpeed));

        // Draw Hill wave
        ctx.fillStyle = "#161b33";
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x < width; x += 3) {
          const absoluteX = bikeX - width / 2 + x;
          const ty = height - 100 - Math.sin(absoluteX * 0.005) * 60;
          ctx.lineTo(x, ty);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Neon outline terrain
        ctx.strokeStyle = "#a124f2";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x < width; x += 10) {
          const absoluteX = bikeX - width / 2 + x;
          const ty = height - 100 - Math.sin(absoluteX * 0.005) * 60;
          if (x === 0) ctx.moveTo(x, ty);
          else ctx.lineTo(x, ty);
        }
        ctx.stroke();

        // Draw stunt motorcycle and rider
        ctx.save();
        ctx.translate(width / 2, bikeY - 20);
        ctx.rotate(bikeRotation);

        // Bike frame
        ctx.fillStyle = "#ff0077";
        ctx.beginPath();
        ctx.rect(-20, -15, 36, 10);
        ctx.rect(-8, -25, 6, 20);
        ctx.fill();

        // Wheels
        ctx.strokeStyle = "#333";
        ctx.lineWidth = 5;
        ctx.fillStyle = "#00f0ff";
        ctx.beginPath();
        ctx.arc(-22, 5, 12, 0, Math.PI * 2);
        ctx.arc(18, 5, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rider (Stick posture)
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-5, -35, 7, 0, Math.PI * 2); // Helmet
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-5, -28);
        ctx.lineTo(-12, -15); // Spine
        ctx.moveTo(-5, -24);
        ctx.lineTo(5, -18); // Hands
        ctx.stroke();

        ctx.restore();

        // Trigger crash
        if (Math.abs(bikeRotation) > Math.PI / 1.7 && bikeY >= terrainYAtX) {
          triggerGameOver(localScore);
        }
      }

      // --- GAME 3: RHYTHM JUMP (Geometry Dash, Jetpack Joyride) ---
      else if (nativeGameId === "rhythm-jump") {
        if (jetpackMode) {
          // Jetpack continuous mechanics
          if (keysPressed.current["ArrowUp"] || keysPressed.current["KeyW"] || keysPressed.current["Space"] || isMouseDown) {
            rhythmVelocityY = Math.max(rhythmVelocityY - 0.7, -6);
          } else {
            rhythmVelocityY = Math.min(rhythmVelocityY + 0.45, 6);
          }
          rhythmPlayerY += rhythmVelocityY;
          // Bounds checking
          if (rhythmPlayerY <= 50) {
            rhythmPlayerY = 50;
            rhythmVelocityY = 0;
          }
          if (rhythmPlayerY >= height - 90) {
            rhythmPlayerY = height - 90;
            rhythmVelocityY = 0;
          }
        } else {
          // Standard Geometry Dash click jumper
          if (rhythmGrounded && (keysPressed.current["ArrowUp"] || keysPressed.current["KeyW"] || keysPressed.current["Space"] || keysPressed.current["ArrowRight"])) {
            rhythmVelocityY = -11;
            rhythmGrounded = false;
          }

          rhythmVelocityY += 0.55; // strong gravity
          rhythmPlayerY += rhythmVelocityY;

          if (rhythmPlayerY >= height - 90) {
            rhythmPlayerY = height - 90;
            rhythmVelocityY = 0;
            rhythmGrounded = true;
          }
        }

        // Score increments
        localScore += 2;

        // Obstacle spooling (Spikes / Laser lines)
        if (frames % 60 === 0) {
          const obsHeight = 25 + Math.random() * 30;
          rhythmSpikes.push({
            x: width,
            y: jetpackMode ? (Math.random() > 0.5 ? 80 : height - 120) : height - 90,
            width: 25,
            height: obsHeight,
          });
        }

        // Ground visual lines
        ctx.fillStyle = "#0c0d1c";
        ctx.fillRect(0, height - 90, width, 90);
        ctx.strokeStyle = "#00ff66";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, height - 90);
        ctx.lineTo(width, height - 90);
        ctx.stroke();

        // Draw Spikes / Firepoles
        for (let i = rhythmSpikes.length - 1; i >= 0; i--) {
          const spike = rhythmSpikes[i];
          spike.x -= 6.5;

          ctx.shadowBlur = 10;
          ctx.shadowColor = jetpackMode ? "#ff5e00" : "#ff00dd";
          ctx.fillStyle = jetpackMode ? "#e67e22" : "#9b59b6";
          ctx.beginPath();

          if (jetpackMode) {
            // Zapper bar
            ctx.rect(spike.x, spike.y - 12, spike.width, spike.height);
          } else {
            // Triangle Spikes
            ctx.moveTo(spike.x, spike.y);
            ctx.lineTo(spike.x + spike.width / 2, spike.y - spike.height);
            ctx.lineTo(spike.x + spike.width, spike.y);
          }
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;

          // Box collision
          const playerLeft = 100;
          const playerRight = 135;
          const playerTop = rhythmPlayerY;
          const playerBottom = rhythmPlayerY + 32;

          const spikeLeft = spike.x;
          const spikeRight = spike.x + spike.width;
          const spikeTop = jetpackMode ? spike.y - 12 : spike.y - spike.height;
          const spikeBottom = jetpackMode ? spike.y - 12 + spike.height : spike.y;

          if (playerRight > spikeLeft && playerLeft < spikeRight) {
            if (jetpackMode) {
              if (playerBottom > spikeTop && playerTop < spikeBottom) {
                triggerGameOver(localScore);
              }
            } else {
              if (playerBottom > spikeTop) {
                triggerGameOver(localScore);
              }
            }
          }

          if (spike.x + 40 < 0) {
            rhythmSpikes.splice(i, 1);
          }
        }

        // Draw Neon Player Block with cool face
        ctx.save();
        ctx.translate(115, rhythmPlayerY + 16);
        if (!jetpackMode && !rhythmGrounded) {
          ctx.rotate(frames * 0.1);
        }
        ctx.fillStyle = "#00ffcc";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#00ffcc";
        ctx.fillRect(-16, -16, 32, 32);

        // Face details
        ctx.fillStyle = "#0e0f24";
        ctx.fillRect(-10, -8, 6, 6);
        ctx.fillRect(4, -8, 6, 6);
        ctx.fillRect(-8, 4, 16, 4);
        ctx.restore();
        ctx.shadowBlur = 0;
      }

      // --- GAME 4: FRUIT NINJA (Fruit Ninja) ---
      else if (nativeGameId === "fruit-slice") {
        // Spawn fruit
        if (frames % 40 === 0) {
          const isBomb = Math.random() > 0.85;
          const fruits = ["🍎", "🍌", "🍉", "🍍", "🍓", "🍊"];
          fruitList.push({
            x: 100 + Math.random() * (width - 200),
            y: height,
            vx: -3 + Math.random() * 6,
            vy: -11 - Math.random() * 4,
            sliced: false,
            size: 35,
            color: isBomb ? "#111" : "#ff0077",
            label: isBomb ? "💣" : fruits[Math.floor(Math.random() * fruits.length)],
            isBomb,
          });
        }

        // Draw Fruits
        for (let i = fruitList.length - 1; i >= 0; i--) {
          const f = fruitList[i];
          // Gravity pull
          f.vy += 0.22;
          f.x += f.vx;
          f.y += f.vy;

          if (f.sliced) {
            // Sliced fruit drawing halves flying outward
            ctx.font = "28px Arial";
            ctx.fillText(f.label, f.x - 14, f.y);
            ctx.fillText(f.label, f.x + 14, f.y);
          } else {
            // Whole flying fruit
            ctx.font = `${f.size}px Arial`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(f.label, f.x, f.y);

            // Is sliced detection via mouse swipe proximity
            if (isMouseDown && Math.hypot(mouseX - f.x, mouseY - f.y) < f.size) {
              if (f.isBomb) {
                triggerGameOver(localScore);
              } else {
                f.sliced = true;
                f.vx *= 1.5;
                f.vy = -3;
                localScore += 100;
                sliceCombo++;
                if (sliceCombo >= 3) {
                  localScore += 50; // Combo award
                }
              }
            }
          }

          if (f.y > height + 80) {
            // Miss check (bombs don't count towards misses)
            if (!f.sliced && !f.isBomb) {
              localScore = Math.max(0, localScore - 20); // penalty
            }
            fruitList.splice(i, 1);
          }
        }

        // Draw Slice Trail
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 4;
        ctx.lineJoin = "round";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#00ff88";
        ctx.beginPath();
        for (let i = Math.max(0, swipeTrail.length - 12); i < swipeTrail.length; i++) {
          const trail = swipeTrail[i];
          if (i === 0) ctx.moveTo(trail.x, trail.y);
          else ctx.lineTo(trail.x, trail.y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Decent combo resets
        if (!isMouseDown) sliceCombo = 0;
      }

      // --- GAME 5: SWING (Stickman Hook) ---
      else if (nativeGameId === "swing-physics") {
        if (isHooked && activePegIndex !== -1) {
          const peg = swingPegs[activePegIndex];
          // Rigid rope angular pendulum acceleration calculation
          const dx = stickX - peg.x;
          const dy = stickY - peg.y;
          const angle = Math.atan2(dy, dx);

          // Apply Gravity & centrifugal swing acceleration force
          stickVy += 0.28;
          stickVx *= 0.992; // dampening

          const constraintRadius = stringLength;
          stickX = peg.x + Math.cos(angle) * constraintRadius;
          stickY = peg.y + Math.sin(angle) * constraintRadius;

          // Pull velocities derived from tangent motion
          const tangentX = -Math.sin(angle);
          const tangentY = Math.cos(angle);
          stickVx += tangentX * 0.18;
          stickVy += tangentY * 0.18;
        } else {
          // Free flight
          stickVy += 0.25; // gravity
          stickX += stickVx;
          stickY += stickVy;
        }

        // Camera scroll
        if (stickX > 500) {
          const delta = stickX - 500;
          stickX = 500;
          // Shift pegs left
          swingPegs.forEach((peg) => {
            peg.x -= delta;
            if (peg.x < -100) {
              peg.x += width + 200; // recycle peg
              localScore += 200;
            }
          });
        }

        // Draw Swivel Peg hanger dots
        swingPegs.forEach((peg, id) => {
          ctx.beginPath();
          ctx.fillStyle = activePegIndex === id ? "#ff0077" : "#00ff88";
          ctx.arc(peg.x, peg.y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 12;
          ctx.shadowColor = activePegIndex === id ? "#ff0077" : "#00ff88";
          ctx.stroke();
          ctx.shadowBlur = 0;
        });

        // Draw Swing Cable
        if (isHooked && activePegIndex !== -1) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(stickX, stickY);
          ctx.lineTo(swingPegs[activePegIndex].x, swingPegs[activePegIndex].y);
          ctx.stroke();
        }

        // Draw Acrobat elastic stickman
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(stickX, stickY - 14, 8, 0, Math.PI * 2); // Head
        ctx.fill();

        ctx.strokeStyle = "#00ffea";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(stickX, stickY - 8);
        ctx.lineTo(stickX - stickVx * 0.5, stickY + 12); // legs/spine
        ctx.stroke();

        // Screen Boundaries fail bounds
        if (stickY > height + 20 || stickY < -200) {
          triggerGameOver(localScore);
        }
      }

      // --- GAME 6: SLINGSHOT (Angry Birds) ---
      else if (nativeGameId === "physics-slingshot") {
        if (isFired) {
          birdVy += 0.18; // Gravity
          birdX += birdVx;
          birdY += birdVy;

          // Block collisions
          structuralBlocks.forEach((block) => {
            if (
              birdX > block.x &&
              birdX < block.x + block.w &&
              birdY > block.y &&
              birdY < block.y + block.h
            ) {
              // Crash
              block.hp -= 10;
              birdVx *= -0.4;
              localScore += 500;
            }
          });

          // Pig collisions
          pigs.forEach((pig) => {
            if (pig.alive) {
              const dist = Math.hypot(birdX - pig.x, birdY - pig.y);
              if (dist < pig.r + 14) {
                pig.alive = false;
                localScore += 2000;
                unlockedAchievements.push("Defeated pig target!");
              }
            }
          });

          // Check if bird stopped or went out
          if (birdX > width || birdY > height - 60 || Math.abs(birdVx) < 0.1 && Math.abs(birdVy) < 0.1) {
            // Reset slingshot reload
            isFired = false;
            birdX = 120;
            birdY = 320;
            birdVx = 0;
            birdVy = 0;

            // If all pigs dead, recreate or end
            if (pigs.every((p) => !p.alive)) {
              localScore += 5000;
              triggerGameOver(localScore);
            }
          }
        }

        // Draw Slingshot stand
        ctx.strokeStyle = "#8d6e63";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(120, height - 60);
        ctx.lineTo(120, 320);
        ctx.moveTo(110, 310);
        ctx.lineTo(120, 320);
        ctx.lineTo(130, 310);
        ctx.stroke();

        // Draw launch elastic band (if dragging)
        if (isDragged) {
          ctx.strokeStyle = "#d84315";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(105, 312);
          ctx.lineTo(birdX, birdY);
          ctx.lineTo(125, 312);
          ctx.stroke();
        }

        // Draw Ground sandbed
        ctx.fillStyle = "#3e2723";
        ctx.fillRect(0, height - 60, width, 60);

        // Draw stackable towers
        structuralBlocks.forEach((block) => {
          if (block.hp > 0) {
            ctx.fillStyle = block.material === "wood" ? "#8d6e63" : block.material === "stone" ? "#b0bec5" : "#80deea";
            ctx.fillRect(block.x, block.y, block.w, block.h);
            ctx.strokeStyle = "#212121";
            ctx.strokeRect(block.x, block.y, block.w, block.h);
          }
        });

        // Draw target green chubby pigs
        pigs.forEach((pig) => {
          if (pig.alive) {
            ctx.fillStyle = "#4caf50";
            ctx.beginPath();
            ctx.arc(pig.x, pig.y, pig.r, 0, Math.PI * 2);
            ctx.fill();

            // snout and ears details
            ctx.fillStyle = "#81c784";
            ctx.beginPath();
            ctx.arc(pig.x, pig.y + 3, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#1e4620";
            ctx.fillRect(pig.x - 7, pig.y - 4, 3, 3);
            ctx.fillRect(pig.x + 4, pig.y - 4, 3, 3);
          }
        });

        // Draw launching bird (Red sphere with intense eyebrows!)
        ctx.fillStyle = "#e53935";
        ctx.beginPath();
        ctx.arc(birdX, birdY, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe082"; // tummy
        ctx.beginPath();
        ctx.arc(birdX, birdY + 5, 8, Math.PI, 0);
        ctx.fill();

        // Eyebrows
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(birdX - 8, birdY - 4);
        ctx.lineTo(birdX + 8, birdY - 4);
        ctx.stroke();
      }

      // Draw top bar overlays
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px 'JetBrains Mono', Courier, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`SCORE: ${localScore}`, 20, 40);

      ctx.fillStyle = "#ffdd57";
      ctx.textAlign = "right";
      ctx.fillText(`BEST: ${bestScore}`, width - 20, 40);

      // Recursive loop hook
      setScore(localScore);
      requestRef.current = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    // Cleaners
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      canvas.removeEventListener("mousedown", handleCanvasMouseDown);
      canvas.removeEventListener("mousemove", handleCanvasMouseMove);
      window.removeEventListener("mouseup", handleCanvasMouseUp);
    };
  }, [isPlaying, gameOver, nativeGameId, gameId]);

  const startGame = () => {
    setScore(0);
    setIsPlaying(true);
    setGameOver(false);
  };

  return (
    <div
      ref={containerRef}
      id="native-arcade-console"
      className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-[#0A0A0F] border border-white/10 shadow-2xl p-5 w-full"
    >
      {/* Title Header bar */}
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-cyan opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-cyan"></span>
          </div>
          <span className="font-mono text-xs font-black tracking-widest text-brand-cyan uppercase">
            ARCADE SIMULATION CORE: v3.00
          </span>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-white/40 font-bold uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-brand-cyan" /> Engine Safe
          </span>
          <span className="flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-brand-purple" /> Synthesizer Ready
          </span>
        </div>
      </div>

      {/* Screen Canvas Container */}
      <div className="relative w-full aspect-[16/9] border-2 border-white/10 rounded-2xl bg-[#050508] overflow-hidden group">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full cursor-crosshair block"
        />

        {/* Start Game overlay */}
        {!isPlaying && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050508]/95 backdrop-blur-sm z-10 p-6 text-center shadow-lg shadow-black/80">
            <div className="absolute top-4 left-4 p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5 text-[10px] text-brand-cyan font-mono font-bold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5 animate-pulse" /> Competitive Sync Enabled
            </div>

            <div className="p-4 rounded-full bg-brand-cyan/15 border border-brand-cyan/30 text-brand-cyan mb-4 animate-bounce">
              <Flame className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-black text-white mb-2 uppercase italic tracking-tighter">
              LAUNCH ARCADE MODULE
            </h3>
            <p className="text-xs text-white/55 max-w-md mb-6 font-sans">
              Play our beautifully responsive, high-performance Canvas recreation of <strong className="text-brand-cyan font-black">{gameTitle}</strong> directly. Skip embedding restrictions and secure your highscore.
            </p>

            <button
              id="start-arcade-btn"
              onClick={startGame}
              className="flex items-center gap-2.5 px-8 py-3.5 bg-brand-cyan hover:bg-brand-cyan/95 text-bg-dark font-black tracking-wider uppercase text-xs rounded-full shadow-[0_0_20px_rgba(0,242,255,0.25)] transition duration-150 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" /> Play Native Arcade
            </button>
          </div>
        )}

        {/* Game Over screen */}
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050508]/95 backdrop-blur-md z-15 p-6 text-center">
            <h4 className="text-rose-500 text-xs uppercase font-mono tracking-widest font-black mb-1">
              MISSION FAILURE
            </h4>
            <h3 className="text-4xl font-black text-white tracking-tighter uppercase italic mb-4">
              GAME OVER
            </h3>

            <div className="flex gap-12 mb-8 bg-white/5 border border-white/10 rounded-2xl p-6 px-10">
              <div className="text-center">
                <span className="block text-[10px] font-mono font-bold tracking-wider text-white/40 mb-1 uppercase">
                  FINAL SCORE
                </span>
                <span className="text-3xl font-black text-brand-cyan font-mono">
                  {score.toLocaleString()}
                </span>
              </div>
              <div className="w-[1px] bg-white/10"></div>
              <div className="text-center">
                <span className="block text-[10px] font-mono font-bold tracking-wider text-white/40 mb-1 uppercase">
                  HIGH SCORE
                </span>
                <span className="text-3xl font-black text-brand-purple font-mono">
                  {bestScore.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Achievements row */}
            {unlockedAchievements.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2 justify-center max-w-sm">
                {Array.from(new Set(unlockedAchievements)).map((ach, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-purple/15 border border-brand-purple/30 text-brand-purple font-mono text-[10px] font-bold uppercase tracking-wider"
                  >
                    <Zap className="w-3 h-3" /> {ach}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-4">
              <button
                id="retry-arcade-btn"
                onClick={startGame}
                className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-mono text-xs uppercase font-bold rounded-full border border-white/10 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Try Again
              </button>
              <button
                id="quit-arcade-btn"
                onClick={() => setIsPlaying(false)}
                className="px-6 py-3 bg-[#e53935]/25 border border-[#e53935]/40 hover:bg-[#e53935]/35 text-white font-mono text-xs uppercase font-bold rounded-full transition cursor-pointer"
              >
                Exit Simulator
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controller Guide Helper bar */}
      {isPlaying && !gameOver && (
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-white/50 mt-4 bg-[#050508] p-3.5 rounded-xl border border-white/10">
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse inline-block"></span>
            <span className="font-bold uppercase text-[10px] tracking-wider text-white/40">Controllers Status: ON</span>
          </div>
          <div className="text-right text-white/40 max-w-xl truncate leading-normal">
            {nativeGameId === "runner-gold" && (
              <span>Lane Shift: Left/Right Arrow • Jump: Up Arrow/Space • Slide: Down Arrow</span>
            )}
            {nativeGameId === "bike-physics" && (
              <span>Steer/Tilt: D/A or Left/Right Arrow • Acceleration: Right Arrow • Reverse: Left Arrow</span>
            )}
            {nativeGameId === "rhythm-jump" && (
              <span>Obstacle Avoidance Jump: Up Arrow or Space</span>
            )}
            {nativeGameId === "fruit-slice" && (
              <span>Swipe Mechanics: Click and Drag cursor to slice fruits</span>
            )}
            {nativeGameId === "swing-physics" && (
              <span>Rigid Cable Tether: Click and Hold to attach ceiling rope, release to launch</span>
            )}
            {nativeGameId === "physics-slingshot" && (
              <span>Elastic Slingshot: Click and Drag Red Bird, release to launch at structured boxes</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
