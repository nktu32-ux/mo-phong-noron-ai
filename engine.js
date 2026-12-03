/**
 * engine.js
 * Bộ dựng hình chuyển động mượt 60fps trên HTML5 Canvas.
 * Hỗ trợ:
 *  - Nội suy mượt mà giữa tọa độ 2D phẳng và không gian phối cảnh 3D (morphing).
 *  - Xung năng lượng có đuôi sao chổi (comet-tail pulses) bay dọc theo đường cong Bezier 3D.
 *  - Vòng sóng lan truyền (activation ripples) khi nơ-ron bừng sáng.
 *  - Xoay camera 360° bằng chuột / cảm ứng, thu phóng con lăn, và trỏ chuột xem chi tiết từng nơ-ron.
 */

window.NeuralStageEngine = class NeuralStageEngine {
  constructor(canvas, tooltipEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.tooltipEl = tooltipEl;

    this.model = null;
    this.graph = { nodes: [], edges: [], planes3d: [], maxWaveStage: 3.5 };
    this.nodePositions = new Map(); // Lưu vị trí hiện tại để chuyển cảnh mượt giữa các trạng thái

    // Trạng thái 2D <-> 3D
    this.is3D = false;
    this.blend3D = 0; // 0 = 2D phẳng, 1 = 3D đầy đủ

    // Camera 3D
    this.cam = { yaw: 0, pitch: 0, zoom: 1, panX: 0, panY: 0 };
    this.targetCam = { yaw: 0, pitch: 0, zoom: 1, panX: 0, panY: 0 };
    this.autoRotate = true;

    // Thời gian & sóng suy nghĩ
    this.playing = true;
    this.speed = 1.0;
    this.clock = 0;
    this.waveCursor = 0;
    this.lastTime = performance.now();

    // Tương tác chuột / cảm ứng
    this.isDragging = false;
    this.dragMode = "orbit";
    this.lastPointer = { x: 0, y: 0 };
    this.pointer = { x: -9999, y: -9999 };
    this.hoveredNode = null;
    this.projectedNodes = [];

    // Hạt bụi nền không gian tạo chiều sâu
    this.ambientStars = Array.from({ length: 46 }, (_, i) => ({
      x: Math.sin(i * 12.7) * 380,
      y: Math.cos(i * 7.3) * 240,
      z: Math.sin(i * 4.1) * 260,
      size: 1 + (i % 3) * 0.6
    }));

    this._bindEvents();
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  getPalette() {
    const isLight = document.documentElement.classList.contains("light");
    if (isLight) {
      return {
        isLight: true,
        cyan: "#0284c7",
        indigo: "#4f46e5",
        emerald: "#059669",
        amber: "#d97706",
        rose: "#e11d48",
        muted: "#94a3b8",
        text: "#0f172a",
        subtext: "#475569",
        labelBg: "rgba(255, 255, 255, 0.86)",
        gridLine: "rgba(15, 23, 42, 0.08)"
      };
    }
    return {
      isLight: false,
      cyan: "#38bdf8",
      indigo: "#818cf8",
      emerald: "#34d399",
      amber: "#fbbf24",
      rose: "#fb7185",
      muted: "#475569",
      text: "#f8fafc",
      subtext: "#94a3b8",
      labelBg: "rgba(9, 15, 31, 0.78)",
      gridLine: "rgba(148, 163, 184, 0.1)"
    };
  }

  hexToRgba(hex, alpha) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, rect.width);
    this.height = Math.max(320, rect.height);
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setModel(model, onReadoutUpdate) {
    this.model = model;
    this.onReadoutUpdate = onReadoutUpdate;
    this.waveCursor = 0;
    this.rebuildGraph();
    if (this.is3D && model.defaultCam3D) {
      this.targetCam.yaw = model.defaultCam3D.yaw;
      this.targetCam.pitch = model.defaultCam3D.pitch;
      this.targetCam.zoom = model.defaultCam3D.zoom;
      this.targetCam.panX = 0;
      this.targetCam.panY = 0;
    } else if (!this.is3D) {
      this.resetCamera();
    }
  }

  rebuildGraph() {
    if (!this.model) return;
    this.graph = this.model.buildGraph(this.model.state, this.clock);
    if (this.onReadoutUpdate) {
      this.onReadoutUpdate(this.graph.readoutHtml);
    }
  }

  set3DMode(enable) {
    this.is3D = enable;
    if (enable) {
      const def = (this.model && this.model.defaultCam3D) || { yaw: -0.58, pitch: 0.28, zoom: 1 };
      this.targetCam.yaw = def.yaw;
      this.targetCam.pitch = def.pitch;
      this.targetCam.zoom = def.zoom;
      this.targetCam.panX = 0;
      this.targetCam.panY = 0;
    } else {
      this.targetCam.yaw = 0;
      this.targetCam.pitch = 0;
      this.targetCam.zoom = 1;
      this.targetCam.panX = 0;
      this.targetCam.panY = 0;
    }
  }

  resetCamera() {
    if (this.is3D) {
      const def = (this.model && this.model.defaultCam3D) || { yaw: -0.58, pitch: 0.28, zoom: 1 };
      this.targetCam = { yaw: def.yaw, pitch: def.pitch, zoom: def.zoom, panX: 0, panY: 0 };
    } else {
      this.targetCam = { yaw: 0, pitch: 0, zoom: 1, panX: 0, panY: 0 };
    }
  }

  triggerWave() {
    this.waveCursor = 0;
    if (!this.playing) {
      this.playing = true;
    }
  }

  projectPoint(wx, wy, wz) {
    const cosY = Math.cos(this.cam.yaw);
    const sinY = Math.sin(this.cam.yaw);
    const cosP = Math.cos(this.cam.pitch);
    const sinP = Math.sin(this.cam.pitch);

    const x1 = wx * cosY + wz * sinY;
    const z1 = -wx * sinY + wz * cosY;
    const y2 = wy * cosP - z1 * sinP;
    const z2 = wy * sinP + z1 * cosP;

    const fov = 740;
    const persp3d = fov / Math.max(180, fov + z2);
    const persp = 1 + (persp3d - 1) * this.blend3D;

    // Tự co giãn theo kích thước khung vẽ để không bị tràn trên màn hình nhỏ
    const baseScale = Math.min(this.width / 690, this.height / 430) * this.cam.zoom;
    const scale = baseScale * persp;

    return {
      sx: this.width * 0.5 + this.cam.panX + x1 * scale,
      sy: this.height * 0.5 + this.cam.panY + y2 * scale,
      depth: z2,
      scale
    };
  }

  _bindEvents() {
    this.canvas.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.dragMode = e.shiftKey || e.button === 2 ? "pan" : this.is3D ? "orbit" : "pan";
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener("pointermove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };

        if (this.dragMode === "orbit" && this.is3D) {
          this.targetCam.yaw += dx * 0.0065;
          this.targetCam.pitch = Math.max(-1.2, Math.min(1.2, this.targetCam.pitch + dy * 0.0065));
        } else {
          this.targetCam.panX += dx;
          this.targetCam.panY += dy;
        }
      }
      this._updateHover();
    });

    const endDrag = () => {
      this.isDragging = false;
    };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
    this.canvas.addEventListener("pointerleave", () => {
      this.pointer = { x: -9999, y: -9999 };
      this.hoveredNode = null;
      this._renderTooltip();
    });

    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        this.targetCam.zoom = Math.max(0.58, Math.min(2.15, this.targetCam.zoom * factor));
      },
      { passive: false }
    );
  }

  _updateHover() {
    let found = null;
    let bestDist = Infinity;

    // Ưu tiên nút gần người xem hơn
    for (let i = this.projectedNodes.length - 1; i >= 0; i--) {
      const item = this.projectedNodes[i];
      const dx = this.pointer.x - item.proj.sx;
      const dy = this.pointer.y - item.proj.sy;
      const hitRadius = Math.max(14, item.screenR + 7);
      const d = Math.hypot(dx, dy);
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        found = item;
      }
    }

    this.hoveredNode = found ? found.node : null;
    this._renderTooltip(found);
  }

  _renderTooltip(projItem) {
    if (!this.tooltipEl) return;
    if (!projItem || !this.hoveredNode) {
      this.tooltipEl.classList.add("hidden");
      return;
    }

    const n = this.hoveredNode;
    this.tooltipEl.innerHTML = `
      <div class="tt-title">${n.label}</div>
      <div class="tt-role">${n.role}</div>
      <div class="tt-val">${n.sublabel || `Mức kích hoạt: ${(n.activation * 100).toFixed(0)}%`}</div>
    `;
    this.tooltipEl.classList.remove("hidden");

    const x = Math.min(this.width - 275, Math.max(12, projItem.proj.sx + 16));
    const y = Math.min(this.height - 105, Math.max(12, projItem.proj.sy - 28));
    this.tooltipEl.style.left = `${x}px`;
    this.tooltipEl.style.top = `${y}px`;
  }

  start() {
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  update(dt) {
    const smooth = 1 - Math.exp(-7.5 * dt);

    // Chuyển mượt 2D <-> 3D
    const targetBlend = this.is3D ? 1 : 0;
    this.blend3D += (targetBlend - this.blend3D) * smooth;

    // Tự động xoay nhẹ trong 3D khi không kéo chuột
    if (this.is3D && this.autoRotate && !this.isDragging && this.playing) {
      this.targetCam.yaw += dt * 0.18 * this.speed;
    }

    this.cam.yaw += (this.targetCam.yaw - this.cam.yaw) * smooth;
    this.cam.pitch += (this.targetCam.pitch - this.cam.pitch) * smooth;
    this.cam.zoom += (this.targetCam.zoom - this.cam.zoom) * smooth;
    this.cam.panX += (this.targetCam.panX - this.cam.panX) * smooth;
    this.cam.panY += (this.targetCam.panY - this.cam.panY) * smooth;

    if (this.playing) {
      this.clock += dt * this.speed;
      const maxStage = this.graph.maxWaveStage || 3.5;
      this.waveCursor = (this.waveCursor + dt * 1.15 * this.speed) % maxStage;

      // Mô hình CNN có kính lúp trượt liên tục theo thời gian
      if (this.graph.isDynamicPerFrame && this.model) {
        const prevSlot = this._lastScanSlot;
        const curSlot = Math.floor((this.clock * 1.35) % 9);
        if (curSlot !== prevSlot) {
          this._lastScanSlot = curSlot;
          this.rebuildGraph();
        }
      }
    }

    // Nội suy tọa độ từng nút (giúp cả đổi tham số lẫn đổi 2D/3D đều lướt êm ái)
    const nodeSmooth = 1 - Math.exp(-9.5 * dt);
    for (const n of this.graph.nodes) {
      const tx = n.pos2d.x + (n.pos3d.x - n.pos2d.x) * this.blend3D;
      const ty = n.pos2d.y + (n.pos3d.y - n.pos2d.y) * this.blend3D;
      const tz = n.pos2d.z + (n.pos3d.z - n.pos2d.z) * this.blend3D;

      if (!this.nodePositions.has(n.id)) {
        this.nodePositions.set(n.id, { x: tx, y: ty, z: tz });
      } else {
        const cur = this.nodePositions.get(n.id);
        cur.x += (tx - cur.x) * nodeSmooth;
        cur.y += (ty - cur.y) * nodeSmooth;
        cur.z += (tz - cur.z) * nodeSmooth;
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    const pal = this.getPalette();
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Vẽ lưới nền & hạt không gian 3D
    this._drawBackdrop(ctx, pal);

    // 2. Vẽ các khung mặt phẳng / vòng định hướng 3D (khi blend3D > 0.03)
    if (this.blend3D > 0.03 && this.graph.planes3d) {
      this._drawPlanes3D(ctx, pal);
    }

    // 3. Chiếu tất cả các nút sang tọa độ màn hình
    const nodeMap = new Map();
    const projList = this.graph.nodes.map((n) => {
      const pos = this.nodePositions.get(n.id) || n.pos2d;
      // Thêm dao động "nhịp thở" cực nhẹ cho các nơ-ron sống động
      const floatY = Math.sin(this.clock * 2.1 + pos.x * 0.03) * 2.2;
      const proj = this.projectPoint(pos.x, pos.y + floatY, pos.z);
      const screenR = Math.max(4, n.radius * proj.scale);
      const item = { node: n, world: { x: pos.x, y: pos.y + floatY, z: pos.z }, proj, screenR };
      nodeMap.set(n.id, item);
      return item;
    });

    // Sắp xếp xa vẽ trước, gần vẽ sau (Painter's Algorithm cho 3D chuẩn xác)
    projList.sort((a, b) => b.proj.depth - a.proj.depth);
    this.projectedNodes = projList;

    // 4. Vẽ các dây nối thần kinh (Synapses) + Xung hạt sao chổi chạy dọc dây
    this._drawEdges(ctx, pal, nodeMap);

    // 5. Vẽ các nơ-ron + Vòng sóng lan truyền + Nhãn chữ
    this._drawNodes(ctx, pal, projList);
  }

  _drawBackdrop(ctx, pal) {
    // Lưới sàn 3D mờ khi sang chế độ 3D
    if (this.blend3D > 0.04) {
      ctx.save();
      ctx.strokeStyle = pal.gridLine;
      ctx.globalAlpha = this.blend3D * 0.85;
      ctx.lineWidth = 1;
      const floorY = 168;
      for (let gx = -300; gx <= 300; gx += 60) {
        const p1 = this.projectPoint(gx, floorY, -220);
        const p2 = this.projectPoint(gx, floorY, 220);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }
      for (let gz = -220; gz <= 220; gz += 55) {
        const p1 = this.projectPoint(-300, floorY, gz);
        const p2 = this.projectPoint(300, floorY, gz);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Các hạt bụi ánh sáng tạo cảm giác trôi nổi
    for (const s of this.ambientStars) {
      const pr = this.projectPoint(s.x, s.y, s.z * this.blend3D);
      ctx.fillStyle = this.hexToRgba(pal.indigo, pal.isLight ? 0.14 : 0.22);
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPlanes3D(ctx, pal) {
    ctx.save();
    for (const pl of this.graph.planes3d) {
      const col = pal[pl.colorKey] || pal.indigo;
      if (pl.type === "plane") {
        const hw = pl.w * 0.5;
        const hh = pl.h * 0.5;
        const corners = [
          this.projectPoint(pl.x, -hh, -hw),
          this.projectPoint(pl.x, -hh, hw),
          this.projectPoint(pl.x, hh, hw),
          this.projectPoint(pl.x, hh, -hw)
        ];
        ctx.beginPath();
        ctx.moveTo(corners[0].sx, corners[0].sy);
        for (let i = 1; i < 4; i++) ctx.lineTo(corners[i].sx, corners[i].sy);
        ctx.closePath();
        ctx.fillStyle = this.hexToRgba(col, 0.045 * this.blend3D);
        ctx.fill();
        ctx.strokeStyle = this.hexToRgba(col, 0.24 * this.blend3D);
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (pl.type === "ring" || pl.type === "ringHorizontal") {
        ctx.beginPath();
        const segs = 36;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt =
            pl.type === "ring"
              ? this.projectPoint(pl.x, Math.sin(a) * pl.radius, Math.cos(a) * pl.radius)
              : this.projectPoint(Math.cos(a) * pl.radius, pl.y, Math.sin(a) * pl.radius);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = this.hexToRgba(col, 0.22 * this.blend3D);
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  }

  _getEdgeControlPoint(aItem, bItem, edge) {
    const mx = (aItem.world.x + bItem.world.x) * 0.5;
    let my = (aItem.world.y + bItem.world.y) * 0.5;
    const mz = (aItem.world.z + bItem.world.z) * 0.5;

    const lift2d = edge.curveHeight2d || 0;
    const lift3d = edge.arcLift3d ? -edge.arcLift3d : lift2d;
    my += lift2d * (1 - this.blend3D) + lift3d * this.blend3D;

    return this.projectPoint(mx, my, mz);
  }

  _quadPoint(p0, p1, p2, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.sx + 2 * inv * t * p1.sx + t * t * p2.sx,
      y: inv * inv * p0.sy + 2 * inv * t * p1.sy + t * t * p2.sy
    };
  }

  _drawEdges(ctx, pal, nodeMap) {
    const hoveredId = this.hoveredNode ? this.hoveredNode.id : null;

    for (const e of this.graph.edges) {
      if (e.hideIfWeak && !hoveredId) continue;

      const a = nodeMap.get(e.from);
      const b = nodeMap.get(e.to);
      if (!a || !b) continue;

      const isConnectedHover = hoveredId && (e.from === hoveredId || e.to === hoveredId);
      const dimByHover = hoveredId && !isConnectedHover;

      const col = pal[e.colorKey] || pal.cyan;
      const ctrl = this._getEdgeControlPoint(a, b, e);

      let alpha = 0.12 + e.activeStrength * 0.52;
      if (e.isBeam) alpha = 0.65;
      if (isConnectedHover) alpha = 0.92;
      if (dimByHover) alpha *= 0.22;

      ctx.beginPath();
      ctx.moveTo(a.proj.sx, a.proj.sy);
      ctx.quadraticCurveTo(ctrl.sx, ctrl.sy, b.proj.sx, b.proj.sy);
      ctx.strokeStyle = this.hexToRgba(col, alpha);
      ctx.lineWidth = (0.8 + e.activeStrength * 2.4) * ((a.proj.scale + b.proj.scale) * 0.5);
      if (e.weight < 0) {
        ctx.setLineDash([5, 4]);
      }
      ctx.stroke();
      if (e.weight < 0) {
        ctx.setLineDash([]);
      }

      // Xung hạt năng lượng có đuôi sao chổi (Comet-tail pulse)
      if (!e.noPulses && e.activeStrength > 0.14 && !dimByHover) {
        const localPhase = this.waveCursor - (e.waveStage || 0);
        // Phát xung chính theo đợt sóng + xung phụ nhịp nhàng trên các nhánh mạnh
        let tPulse = -1;
        if (localPhase >= 0 && localPhase <= 0.95) {
          tPulse = localPhase / 0.95;
        } else if (e.isAttention || e.isBeam) {
          tPulse = (this.clock * 0.85 + (e.activeStrength * 3.1)) % 1;
        }

        if (tPulse >= 0 && tPulse <= 1) {
          const tailSteps = 6;
          for (let s = tailSteps; s >= 0; s--) {
            const tt = Math.max(0, tPulse - s * 0.032);
            const pt = this._quadPoint(a.proj, ctrl, b.proj, tt);
            const frac = 1 - s / (tailSteps + 1);
            const rDot = (1.6 + e.activeStrength * 2.8) * frac * ((a.proj.scale + b.proj.scale) * 0.5);

            ctx.beginPath();
            ctx.arc(pt.x, pt.y, rDot, 0, Math.PI * 2);
            ctx.fillStyle = s === 0 ? "#ffffff" : this.hexToRgba(col, frac * 0.88);
            ctx.fill();
          }
        }
      }
    }
  }

  _drawNodes(ctx, pal, projList) {
    const hoveredId = this.hoveredNode ? this.hoveredNode.id : null;

    for (const item of projList) {
      const { node, proj, screenR } = item;
      const col = pal[node.colorKey] || pal.cyan;
      const isHovered = hoveredId === node.id;

      // Hiệu ứng bừng sáng khi đợt sóng suy nghĩ chạm tới nơ-ron
      const waveDist = this.waveCursor - (node.waveStage || 0);
      const waveBoost = waveDist >= 0 && waveDist < 0.7 ? Math.sin((waveDist / 0.7) * Math.PI) : 0;
      const energy = Math.min(1, node.activation * 0.85 + waveBoost * 0.35);

      // 1. Vòng sóng kích hoạt lan tỏa (Shockwave Ripple)
      if (waveDist > 0 && waveDist < 0.75 && node.activation > 0.35) {
        const rippleProg = waveDist / 0.75;
        const rippleR = screenR + rippleProg * screenR * 1.65;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, rippleR, 0, Math.PI * 2);
        ctx.strokeStyle = this.hexToRgba(col, (1 - rippleProg) * 0.55);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // 2. Hào quang phát sáng (Outer Glow)
      if (energy > 0.25 || isHovered || node.isScannerHighlight) {
        const glowR = screenR * (isHovered ? 2.5 : 2.05);
        const gradGlow = ctx.createRadialGradient(proj.sx, proj.sy, screenR * 0.3, proj.sx, proj.sy, glowR);
        gradGlow.addColorStop(0, this.hexToRgba(col, 0.38 * energy + (isHovered ? 0.25 : 0)));
        gradGlow.addColorStop(1, this.hexToRgba(col, 0));
        ctx.fillStyle = gradGlow;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Quả cầu nơ-ron 3D (Shaded Sphere)
      const gradSphere = ctx.createRadialGradient(
        proj.sx - screenR * 0.32,
        proj.sy - screenR * 0.32,
        screenR * 0.12,
        proj.sx,
        proj.sy,
        screenR
      );
      gradSphere.addColorStop(0, energy > 0.45 ? "#ffffff" : this.hexToRgba(col, 0.85));
      gradSphere.addColorStop(0.45, this.hexToRgba(col, 0.45 + energy * 0.5));
      gradSphere.addColorStop(1, this.hexToRgba(col, pal.isLight ? 0.85 : 0.32));

      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, screenR, 0, Math.PI * 2);
      ctx.fillStyle = gradSphere;
      ctx.fill();

      ctx.lineWidth = isHovered || node.isCore ? 2.2 : 1.2;
      ctx.strokeStyle = isHovered ? "#ffffff" : this.hexToRgba(col, 0.9);
      ctx.stroke();

      // Vòng quỹ đạo quanh các nút Lõi (Perceptron Soma, Router, Đại từ)
      if (node.isCore) {
        ctx.save();
        ctx.translate(proj.sx, proj.sy);
        ctx.rotate(this.clock * 0.9);
        ctx.beginPath();
        ctx.ellipse(0, 0, screenR * 1.38, screenR * 0.62, 0.35, 0, Math.PI * 2);
        ctx.strokeStyle = this.hexToRgba(col, 0.55);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Số liệu ngay bên trong nút lớn
      if (node.displayValue && screenR >= 13) {
        ctx.font = `700 ${Math.max(9, Math.round(screenR * 0.52))}px system-ui, sans-serif`;
        ctx.fillStyle = pal.isLight ? "#0f172a" : "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(node.displayValue, proj.sx, proj.sy);
      }

      // 5. Nhãn tên nơ-ron gọn gàng, không gây rối mắt cho lưới dày (như pixel CNN)
      const shouldShowLabel =
        isHovered ||
        (!node.hideLabelUnlessFirst && node.radius >= 13.5);

      if (shouldShowLabel) {
        ctx.font = `600 ${Math.max(10.5, Math.min(13, 11.5 * proj.scale))}px system-ui, sans-serif`;
        const textW = ctx.measureText(node.label).width;
        const padX = 6;
        const boxH = 18;
        const ly = proj.sy + screenR + 13;

        ctx.fillStyle = pal.labelBg;
        ctx.beginPath();
        ctx.roundRect(proj.sx - textW * 0.5 - padX, ly - boxH * 0.5, textW + padX * 2, boxH, 6);
        ctx.fill();

        ctx.fillStyle = pal.text;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(node.label, proj.sx, ly);
      }
    }
  }
};
