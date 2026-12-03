/**
 * models.js
 * Định nghĩa 6 cấp độ mô hình nơ-ron AI từ đơn giản nhất đến phức tạp nhất.
 * Mỗi mô hình đều có tọa độ 2D (sơ đồ phẳng dễ đọc) và tọa độ 3D (không gian chiều sâu)
 * để chuyển đổi qua lại mượt mà.
 */

window.AI_MODELS = (function () {
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
  }

  // ============================================================================
  // CẤP ĐỘ 1: PERCEPTRON ĐƠN (1958) — 1 TẾ BÀO NƠ-RON DUY NHẤT
  // ============================================================================
  const perceptronModel = {
    id: "perceptron",
    level: 1,
    shortName: "Perceptron Đơn",
    subtitle: "1 nơ-ron ra quyết định",
    title: "Cấp độ 1: Nơ-ron Nhân Tạo Đơn (Perceptron)",
    complexity: "Đơn giản nhất • 1 nơ-ron",
    defaultCam3D: { yaw: -0.62, pitch: 0.28, zoom: 1.02 },
    summary:
      "Đây là viên gạch đầu tiên của mọi AI. Một nơ-ron đơn nhận các thông tin đầu vào, nhân mỗi thông tin với 'độ quan trọng' (gọi là Trọng số - Weight), cộng tất cả lại rồi quyết định xem có vượt ngưỡng để phát tín hiệu hay không.",
    steps: [
      "<strong>Nhận tín hiệu đầu vào (Inputs):</strong> Mỗi yếu tố thực tế được đổi thành con số từ 0 đến 1.",
      "<strong>Nhân với Trọng số (Weights):</strong> Yếu tố ủng hộ mang trọng số dương (tia xanh), yếu tố cản trở mang trọng số âm (tia hồng).",
      "<strong>Cộng dồn & Hàm kích hoạt:</strong> Thân nơ-ron cộng tổng năng lượng và đi qua hàm làm mượt (như Sigmoid) để đưa ra xác suất quyết định."
    ],
    analogy:
      "Giống như bạn quyết định có đi dạo chiều nay không: Trời nắng đẹp (+ điểm), có bạn đi cùng (+ điểm), nhưng đang mệt (- điểm). Nếu tổng điểm đủ lớn, não bạn chốt: Đi thôi!",
    state: {
      x1: 0.85,
      x2: 0.75,
      x3: 0.25,
      bias: -0.3,
      actFn: "sigmoid"
    },
    controls: [
      { type: "slider", key: "x1", label: "Trời nắng đẹp (x₁ • trọng số +1.3)", min: 0, max: 1, step: 0.05 },
      { type: "slider", key: "x2", label: "Có bạn rủ đi (x₂ • trọng số +1.1)", min: 0, max: 1, step: 0.05 },
      { type: "slider", key: "x3", label: "Đang bận / mệt (x₃ • trọng số -1.6)", min: 0, max: 1, step: 0.05 },
      { type: "slider", key: "bias", label: "Độ hào hứng sẵn (Bias b)", min: -1.5, max: 1.5, step: 0.05 },
      {
        type: "presets",
        key: "actFn",
        label: "Hàm kích hoạt (cách nơ-ron phản ứng):",
        options: [
          { value: "sigmoid", label: "Sigmoid (Mượt 0→1)" },
          { value: "relu", label: "ReLU (Bật khi > 0)" },
          { value: "step", label: "Ngưỡng cứng (0 hoặc 1)" }
        ]
      }
    ],
    buildGraph(state) {
      const w1 = 1.3;
      const w2 = 1.1;
      const w3 = -1.6;
      const zSum = state.x1 * w1 + state.x2 * w2 + state.x3 * w3 + state.bias;

      let outVal = 0;
      if (state.actFn === "sigmoid") outVal = sigmoid(zSum * 1.8);
      else if (state.actFn === "relu") outVal = clamp(zSum / 2.2, 0, 1);
      else outVal = zSum >= 0 ? 1 : 0;

      const inputs = [
        { id: "x1", label: "Trời đẹp (x₁)", val: state.x1, w: w1, y2d: -120, angle3d: 0.4 },
        { id: "x2", label: "Có bạn (x₂)", val: state.x2, w: w2, y2d: -40, angle3d: 1.95 },
        { id: "x3", label: "Đang mệt (x₃)", val: state.x3, w: w3, y2d: 45, angle3d: 3.55 },
        {
          id: "bias",
          label: "Độ lệch (Bias)",
          val: Math.abs(state.bias) / 1.5,
          rawText: (state.bias >= 0 ? "+" : "") + state.bias.toFixed(2),
          w: state.bias >= 0 ? 0.9 : -0.9,
          y2d: 125,
          angle3d: 5.1
        }
      ];

      const nodes = [];
      const edges = [];

      inputs.forEach((inp) => {
        const r3d = 118;
        nodes.push({
          id: inp.id,
          label: inp.label,
          sublabel: inp.rawText ? `Giá trị: ${inp.rawText}` : `Đầu vào: ${inp.val.toFixed(2)}`,
          role: "Tín hiệu đầu vào cung cấp dữ liệu thô cho nơ-ron",
          activation: clamp(inp.val, 0.08, 1),
          displayValue: inp.rawText || inp.val.toFixed(2),
          radius: 17,
          colorKey: inp.w >= 0 ? "cyan" : "rose",
          waveStage: 0,
          pos2d: { x: -230, y: inp.y2d, z: 0 },
          pos3d: {
            x: -205,
            y: Math.sin(inp.angle3d) * r3d,
            z: Math.cos(inp.angle3d) * r3d
          }
        });

        const contrib = inp.id === "bias" ? Math.abs(state.bias) : inp.val * Math.abs(inp.w);
        edges.push({
          from: inp.id,
          to: "soma",
          weight: inp.w,
          activeStrength: clamp(contrib / 1.4, 0.08, 1),
          colorKey: inp.w >= 0 ? "cyan" : "rose",
          waveStage: 0,
          curveHeight2d: inp.y2d * -0.12
        });
      });

      nodes.push({
        id: "soma",
        label: "Thân Nơ-ron (Σ)",
        sublabel: `Tổng z = ${zSum.toFixed(2)}`,
        role: `Cộng có trọng số rồi áp dụng hàm ${state.actFn.toUpperCase()}`,
        activation: outVal,
        displayValue: `Σ=${zSum.toFixed(2)}`,
        radius: 34,
        isCore: true,
        colorKey: outVal >= 0.5 ? "emerald" : "indigo",
        waveStage: 1,
        pos2d: { x: 0, y: 0, z: 0 },
        pos3d: { x: 0, y: 0, z: 0 }
      });

      const decisionLabel = outVal >= 0.5 ? "ĐI DẠO! ✓" : "Ở NHÀ ✕";
      nodes.push({
        id: "out",
        label: decisionLabel,
        sublabel: `Mức kích hoạt: ${(outVal * 100).toFixed(0)}%`,
        role: "Đầu ra quyết định cuối cùng của nơ-ron",
        activation: outVal,
        displayValue: `${(outVal * 100).toFixed(0)}%`,
        radius: 26,
        colorKey: outVal >= 0.5 ? "emerald" : "amber",
        waveStage: 2,
        pos2d: { x: 230, y: 0, z: 0 },
        pos3d: { x: 215, y: 0, z: 0 }
      });

      edges.push({
        from: "soma",
        to: "out",
        weight: 1.4,
        activeStrength: clamp(outVal, 0.12, 1),
        colorKey: outVal >= 0.5 ? "emerald" : "amber",
        waveStage: 1,
        curveHeight2d: 0
      });

      const planes3d = [
        { type: "ring", x: -205, radius: 118, colorKey: "cyan", label: "Vòng Đầu Vào" },
        { type: "ring", x: 0, radius: 58, colorKey: "indigo", label: "Lõi Xử Lý" }
      ];

      const readoutHtml = `
        <div class="formula-line">z = (${state.x1.toFixed(2)}×1.3) + (${state.x2.toFixed(2)}×1.1) - (${state.x3.toFixed(2)}×1.6) + (${state.bias.toFixed(2)}) = <strong>${zSum.toFixed(2)}</strong></div>
        <div>Sau hàm <strong>${state.actFn.toUpperCase()}</strong> → Xác suất kích hoạt: <strong>${(outVal * 100).toFixed(1)}%</strong> (${decisionLabel})</div>
        <div class="meter-bar"><div class="meter-fill" style="width:${(outVal * 100).toFixed(1)}%"></div></div>
      `;

      return { nodes, edges, planes3d, maxWaveStage: 2.6, readoutHtml };
    }
  };

  // ============================================================================
  // CẤP ĐỘ 2: MẠNG NƠ-RON ĐA TẦNG (MLP) + LAN TRUYỀN NGƯỢC (BACKPROPAGATION)
  // ============================================================================
  const mlpPresets = {
    cat: {
      name: "Mèo con",
      inputs: [0.95, 0.92, 0.82, 0.08],
      hidden1: [0.9, 0.85, 0.35, 0.78, 0.25, 0.88],
      hidden2: [0.92, 0.84, 0.22, 0.76, 0.18],
      outputs: [0.91, 0.06, 0.03]
    },
    dog: {
      name: "Chó Corgi",
      inputs: [0.68, 0.22, 0.55, 0.96],
      hidden1: [0.45, 0.28, 0.92, 0.32, 0.88, 0.54],
      hidden2: [0.24, 0.89, 0.94, 0.3, 0.82],
      outputs: [0.07, 0.89, 0.04]
    },
    bird: {
      name: "Chim sẻ",
      inputs: [0.12, 0.06, 0.96, 0.15],
      hidden1: [0.18, 0.74, 0.22, 0.91, 0.68, 0.15],
      hidden2: [0.15, 0.22, 0.35, 0.93, 0.88],
      outputs: [0.04, 0.05, 0.91]
    }
  };

  const mlpModel = {
    id: "mlp",
    level: 2,
    shortName: "Mạng Đa Tầng (MLP)",
    subtitle: "Ghép đặc trưng & Tự sửa sai",
    title: "Cấp độ 2: Mạng Đa Tầng (Multi-Layer Perceptron)",
    complexity: "Cơ bản • Nhiều tầng ẩn",
    defaultCam3D: { yaw: -0.58, pitch: 0.26, zoom: 0.98 },
    summary:
      "Một nơ-ron đơn không thể nhận diện những khái niệm phức tạp. Khi xếp hàng chục nơ-ron thành nhiều tầng nối tiếp nhau (Tầng ẩn - Hidden Layers), tầng đầu nhận nét thô, tầng sau ghép các nét thành bộ phận, tầng cuối nhận ra con vật!",
    steps: [
      "<strong>Tầng đầu vào:</strong> Nhận 4 đặc điểm quan sát được (tai nhọn, ria dài, thân nhỏ, tiếng sủa).",
      "<strong>Các tầng ẩn (Hidden Layers):</strong> Tự động kết hợp nhiều dấu hiệu lẻ tẻ thành đặc trưng cấp cao.",
      "<strong>Lan truyền ngược (Backpropagation):</strong> Khi đoán sai, sóng tín hiệu tím-vàng chạy NGƯỢC từ phải sang trái để tinh chỉnh lại các dây nối — đó chính là lúc AI 'học'!"
    ],
    analogy:
      "Giống như dây chuyền thám tử: Người thứ nhất ghi nhận manh mối lẻ, người thứ hai xâu chuỗi manh mối, trưởng nhóm đưa ra kết luận. Nếu đoán trật, trưởng nhóm gửi góp ý ngược lại để cả đội rút kinh nghiệm.",
    state: {
      sample: "cat",
      flowDir: "forward"
    },
    controls: [
      {
        type: "presets",
        key: "sample",
        label: "Chọn dữ liệu đầu vào cho mạng nhận diện:",
        options: [
          { value: "cat", label: "Mẫu: Mèo con" },
          { value: "dog", label: "Mẫu: Chó Corgi" },
          { value: "bird", label: "Mẫu: Chim sẻ" }
        ]
      },
      {
        type: "presets",
        key: "flowDir",
        label: "Chế độ hoạt động của nơ-ron:",
        options: [
          { value: "forward", label: "Suy nghĩ tiến (Forward)" },
          { value: "backprop", label: "Học sửa sai (Backprop ←)" }
        ]
      }
    ],
    buildGraph(state) {
      const p = mlpPresets[state.sample] || mlpPresets.cat;
      const isBack = state.flowDir === "backprop";

      const layerSpecs = [
        {
          x: -245,
          title: "Đầu vào",
          vals: p.inputs,
          labels: ["Tai nhọn", "Ria mép dài", "Thân nhỏ nhắn", "Sủa gâu gâu"],
          role: "Tầng Đầu Vào (Input Layer)",
          cols3d: 2,
          color: "cyan"
        },
        {
          x: -82,
          title: "Tầng ẩn 1",
          vals: p.hidden1,
          labels: ["Ẩn 1.1", "Ẩn 1.2", "Ẩn 1.3", "Ẩn 1.4", "Ẩn 1.5", "Ẩn 1.6"],
          role: "Tầng Ẩn 1: Gom các đặc điểm thô liên quan nhau",
          cols3d: 2,
          color: "indigo"
        },
        {
          x: 82,
          title: "Tầng ẩn 2",
          vals: p.hidden2,
          labels: ["Ẩn 2.1", "Ẩn 2.2", "Ẩn 2.3", "Ẩn 2.4", "Ẩn 2.5"],
          role: "Tầng Ẩn 2: Hình thành khái niệm trừu tượng",
          cols3d: 2,
          color: "indigo"
        },
        {
          x: 245,
          title: "Dự đoán",
          vals: p.outputs,
          labels: ["Mèo con", "Chó Corgi", "Chim sẻ"],
          role: "Tầng Đầu Ra (Softmax xác suất phân loại)",
          cols3d: 1,
          color: "emerald"
        }
      ];

      const nodes = [];
      const layerNodeIds = [];

      layerSpecs.forEach((layer, lIdx) => {
        const count = layer.vals.length;
        const ids = [];
        const rows3d = Math.ceil(count / layer.cols3d);

        layer.vals.forEach((v, i) => {
          const id = `L${lIdx}_${i}`;
          ids.push(id);
          const y2d = (i - (count - 1) / 2) * (count > 5 ? 50 : 64);

          const col = i % layer.cols3d;
          const row = Math.floor(i / layer.cols3d);
          const y3d = (row - (rows3d - 1) / 2) * 72;
          const z3d = layer.cols3d > 1 ? (col - 0.5) * 92 : 0;

          nodes.push({
            id,
            label: layer.labels[i],
            sublabel: `Kích hoạt: ${(v * 100).toFixed(0)}%`,
            role: layer.role,
            activation: v,
            displayValue: lIdx === 3 ? `${(v * 100).toFixed(0)}%` : "",
            radius: lIdx === 3 ? 20 : 14,
            colorKey: isBack ? "amber" : layer.color,
            waveStage: isBack ? 3 - lIdx : lIdx,
            pos2d: { x: layer.x, y: y2d, z: 0 },
            pos3d: { x: layer.x, y: y3d, z: z3d }
          });
        });
        layerNodeIds.push(ids);
      });

      const edges = [];
      for (let l = 0; l < layerNodeIds.length - 1; l++) {
        const fromIds = layerNodeIds[l];
        const toIds = layerNodeIds[l + 1];
        fromIds.forEach((fId, fi) => {
          toIds.forEach((tId, ti) => {
            const vFrom = layerSpecs[l].vals[fi];
            const vTo = layerSpecs[l + 1].vals[ti];
            const pseudoW = Math.sin((fi + 1) * 2.3 + (ti + 1) * 1.7 + l);
            const strength = clamp(vFrom * vTo * (0.55 + 0.45 * Math.abs(pseudoW)), 0.04, 1);

            edges.push({
              from: isBack ? tId : fId,
              to: isBack ? fId : tId,
              weight: pseudoW >= -0.25 ? 0.8 : -0.6,
              activeStrength: strength,
              colorKey: isBack ? "amber" : strength > 0.42 ? "cyan" : "indigo",
              waveStage: isBack ? 2 - l : l,
              hideIfWeak: strength < 0.16
            });
          });
        });
      }

      const planes3d = layerSpecs.map((l) => ({
        type: "plane",
        x: l.x,
        w: 135,
        h: 210,
        colorKey: isBack ? "amber" : l.color,
        label: l.title
      }));

      const bestIdx = p.outputs.indexOf(Math.max(...p.outputs));
      const outNames = ["Mèo con", "Chó Corgi", "Chim sẻ"];
      const modeDesc = isBack
        ? "Đang truyền ngược đạo hàm lỗi (Gradient) từ phải sang trái để cập nhật trọng số!"
        : `Kết luận mạnh nhất: <strong>${outNames[bestIdx]} (${(p.outputs[bestIdx] * 100).toFixed(0)}%)</strong>`;

      const readoutHtml = `
        <div>Mẫu đang thử: <strong>${p.name}</strong> • Chế độ: <strong>${isBack ? "Học sửa sai (Backprop)" : "Suy nghĩ tiến (Forward)"}</strong></div>
        <div>${modeDesc}</div>
        <div class="meter-bar"><div class="meter-fill" style="width:${(p.outputs[bestIdx] * 100).toFixed(0)}%"></div></div>
      `;

      return { nodes, edges, planes3d, maxWaveStage: 3.6, readoutHtml };
    }
  };

  // ============================================================================
  // CẤP ĐỘ 3: MẠNG TÍCH CHẬP (CNN) — ĐÔI MẮT QUÉT HÌNH ẢNH 3D
  // ============================================================================
  const cnnPatterns = {
    cross: {
      name: "Chữ X",
      grid: [
        1, 0, 0, 0, 1,
        0, 1, 0, 1, 0,
        0, 0, 1, 0, 0,
        0, 1, 0, 1, 0,
        1, 0, 0, 0, 1
      ],
      fmaps: [
        [0.95, 0.3, 0.9, 0.3, 0.98, 0.3, 0.9, 0.3, 0.95], // Cạnh chéo
        [0.2, 0.25, 0.2, 0.25, 0.4, 0.25, 0.2, 0.25, 0.2], // Đường cong
        [0.15, 0.2, 0.15, 0.2, 0.3, 0.2, 0.15, 0.2, 0.15]  // Nét đứng
      ],
      probs: [0.93, 0.04, 0.03]
    },
    circle: {
      name: "Hình Tròn O",
      grid: [
        0, 1, 1, 1, 0,
        1, 0, 0, 0, 1,
        1, 0, 0, 0, 1,
        1, 0, 0, 0, 1,
        0, 1, 1, 1, 0
      ],
      fmaps: [
        [0.35, 0.2, 0.35, 0.2, 0.1, 0.2, 0.35, 0.2, 0.35],
        [0.92, 0.88, 0.92, 0.88, 0.35, 0.88, 0.92, 0.88, 0.92],
        [0.45, 0.75, 0.45, 0.82, 0.15, 0.82, 0.45, 0.75, 0.45]
      ],
      probs: [0.04, 0.92, 0.04]
    },
    arrow: {
      name: "Mũi Tên ↑",
      grid: [
        0, 0, 1, 0, 0,
        0, 1, 1, 1, 0,
        1, 0, 1, 0, 1,
        0, 0, 1, 0, 0,
        0, 0, 1, 0, 0
      ],
      fmaps: [
        [0.45, 0.82, 0.45, 0.5, 0.35, 0.5, 0.1, 0.2, 0.1],
        [0.2, 0.3, 0.2, 0.25, 0.2, 0.25, 0.1, 0.15, 0.1],
        [0.3, 0.95, 0.3, 0.25, 0.98, 0.25, 0.2, 0.96, 0.2]
      ],
      probs: [0.05, 0.03, 0.92]
    }
  };

  const cnnModel = {
    id: "cnn",
    level: 3,
    shortName: "Thị Giác (CNN)",
    subtitle: "Kính lúp quét ảnh 3D",
    title: "Cấp độ 3: Mạng Tích Chập Thị Giác (CNN)",
    complexity: "Trung cấp • Khối Tensor 3D",
    defaultCam3D: { yaw: -0.66, pitch: 0.32, zoom: 0.95 },
    summary:
      "Khi nhìn một bức ảnh, AI không đọc rời rạc từng chấm màu mà dùng các 'kính lúp lọc nét' (gọi là Kernel 3×3) trượt đều khắp bức ảnh để bóc tách thành từng bản đồ đặc trưng: lớp tìm nét chéo, lớp tìm đường cong, lớp tìm nét thẳng.",
    steps: [
      "<strong>Lưới điểm ảnh (5×5):</strong> Khung kính lúp sáng quét lần lượt từng ô vuông 3×3 trên bức ảnh gốc.",
      "<strong>Bản đồ đặc trưng (Feature Maps):</strong> Mỗi bộ lọc giữ lại một kiểu hình học riêng (chéo, cong, thẳng) xếp thành khối 3D.",
      "<strong>Gom nén (Pooling) & Phân loại:</strong> Nén thông tin quan trọng nhất lại để kết luận bức ảnh là hình gì."
    ],
    analogy:
      "Giống như soi đèn pin qua các tấm kính lọc khác nhau lên một bức tranh: tấm thứ nhất chỉ làm nổi các vạch chéo, tấm thứ hai làm nổi các vòng tròn — gộp lại não biết ngay đó là chữ X hay chữ O.",
    state: {
      pattern: "cross"
    },
    controls: [
      {
        type: "presets",
        key: "pattern",
        label: "Chọn hình ảnh đầu vào cho mắt AI quét:",
        options: [
          { value: "cross", label: "Hình: Chữ X" },
          { value: "circle", label: "Hình: Tròn O" },
          { value: "arrow", label: "Hình: Mũi tên ↑" }
        ]
      }
    ],
    buildGraph(state, animClock = 0) {
      const pat = cnnPatterns[state.pattern] || cnnPatterns.cross;
      const nodes = [];
      const edges = [];

      // Vị trí kính lúp 3x3 đang quét (0..8)
      const scanSlot = Math.floor((animClock * 1.35) % 9);
      const scanRow = Math.floor(scanSlot / 3); // 0..2
      const scanCol = scanSlot % 3;             // 0..2

      // 1. Lưới 5x5 Input Pixels
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const idx = r * 5 + c;
          const pix = pat.grid[idx];
          const inKernel = r >= scanRow && r <= scanRow + 2 && c >= scanCol && c <= scanCol + 2;

          nodes.push({
            id: `px_${r}_${c}`,
            label: `Điểm ảnh (${r + 1},${c + 1})`,
            sublabel: pix > 0.5 ? "Điểm sáng (Nét vẽ)" : "Điểm nền tối",
            role: inKernel ? "Đang nằm trong vùng quét của kính lúp Kernel 3×3!" : "Lưới ảnh đầu vào 5×5",
            activation: pix > 0.5 ? 0.95 : inKernel ? 0.35 : 0.08,
            radius: pix > 0.5 ? 9.5 : 6.5,
            isScannerHighlight: inKernel,
            colorKey: inKernel ? "amber" : pix > 0.5 ? "cyan" : "indigo",
            waveStage: 0,
            pos2d: { x: -275 + c * 24, y: -56 + r * 28, z: 0 },
            pos3d: { x: -235, y: (r - 2) * 38, z: (c - 2) * 38 }
          });
        }
      }

      // 2. 3 Feature Maps (mỗi map 3x3)
      const fmapTitles = ["Lọc Nét Chéo", "Lọc Đường Cong", "Lọc Nét Đứng"];
      const fmapColors = ["cyan", "indigo", "emerald"];

      for (let m = 0; m < 3; m++) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const k = r * 3 + c;
            const act = pat.fmaps[m][k];
            const isTarget = r === scanRow && c === scanCol;
            const fId = `fm_${m}_${r}_${c}`;

            nodes.push({
              id: fId,
              label: `${fmapTitles[m]} (${r + 1},${c + 1})`,
              sublabel: `Độ khớp mẫu: ${(act * 100).toFixed(0)}%`,
              role: `Bản đồ đặc trưng #${m + 1} phát hiện chi tiết hình học`,
              activation: act,
              radius: isTarget ? 10.5 : 7.5,
              isScannerHighlight: isTarget,
              colorKey: isTarget ? "amber" : fmapColors[m],
              waveStage: 1,
              pos2d: { x: -78 + c * 22, y: (m - 1) * 112 + (r - 1) * 24, z: 0 },
              pos3d: { x: -45 + (m - 1) * 14, y: (r - 1) * 42 + (m - 1) * 12, z: (m - 1) * 95 + (c - 1) * 26 }
            });

            // Nối tia chóp quét (Convolution Frustum) từ 4 góc vùng Kernel 3x3 sang điểm đích đang quét
            if (isTarget) {
              const corners = [
                [scanRow, scanCol],
                [scanRow, scanCol + 2],
                [scanRow + 2, scanCol],
                [scanRow + 2, scanCol + 2],
                [scanRow + 1, scanCol + 1]
              ];
              corners.forEach(([kr, kc]) => {
                edges.push({
                  from: `px_${kr}_${kc}`,
                  to: fId,
                  weight: 1.0,
                  activeStrength: Math.max(0.45, act),
                  colorKey: "amber",
                  waveStage: 0,
                  isBeam: true
                });
              });
            }
          }
        }
      }

      // 3. Tầng Gom Nén (Max Pooling - 3 nút đại diện mạnh nhất của 3 bộ lọc)
      for (let m = 0; m < 3; m++) {
        const maxAct = Math.max(...pat.fmaps[m]);
        const pId = `pool_${m}`;
        nodes.push({
          id: pId,
          label: `Gom nén: ${fmapTitles[m]}`,
          sublabel: `Đặc trưng đỉnh: ${(maxAct * 100).toFixed(0)}%`,
          role: "Tầng Max-Pooling: Giữ lại tín hiệu mạnh nhất từ bản đồ đặc trưng",
          activation: maxAct,
          radius: 15,
          colorKey: fmapColors[m],
          waveStage: 2,
          pos2d: { x: 95, y: (m - 1) * 95, z: 0 },
          pos3d: { x: 105, y: 0, z: (m - 1) * 90 }
        });

        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const v = pat.fmaps[m][r * 3 + c];
            if (v > 0.38) {
              edges.push({
                from: `fm_${m}_${r}_${c}`,
                to: pId,
                weight: 0.8,
                activeStrength: v * 0.75,
                colorKey: fmapColors[m],
                waveStage: 1
              });
            }
          }
        }
      }

      // 4. Đầu ra phân loại
      const outLabels = ["Chữ X", "Hình Tròn O", "Mũi Tên ↑"];
      outLabels.forEach((lbl, oi) => {
        const prob = pat.probs[oi];
        const oId = `cnn_out_${oi}`;
        nodes.push({
          id: oId,
          label: lbl,
          sublabel: `Xác suất: ${(prob * 100).toFixed(0)}%`,
          role: "Tầng kết luận hình ảnh nhận diện được",
          activation: prob,
          displayValue: `${(prob * 100).toFixed(0)}%`,
          radius: 20,
          colorKey: prob > 0.5 ? "emerald" : "indigo",
          waveStage: 3,
          pos2d: { x: 248, y: (oi - 1) * 86, z: 0 },
          pos3d: { x: 240, y: (oi - 1) * 76, z: 0 }
        });

        for (let m = 0; m < 3; m++) {
          edges.push({
            from: `pool_${m}`,
            to: oId,
            weight: 0.9,
            activeStrength: clamp(prob * Math.max(...pat.fmaps[m]), 0.08, 1),
            colorKey: prob > 0.5 ? "emerald" : "indigo",
            waveStage: 2
          });
        }
      });

      const planes3d = [
        { type: "plane", x: -235, w: 185, h: 185, colorKey: "cyan", label: "Ảnh 5×5" },
        { type: "plane", x: -45, w: 255, h: 165, colorKey: "indigo", label: "Khối Feature Maps" },
        { type: "plane", x: 105, w: 220, h: 90, colorKey: "emerald", label: "Pooling" }
      ];

      const best = pat.probs.indexOf(Math.max(...pat.probs));
      const readoutHtml = `
        <div>Đang quét ảnh: <strong>${pat.name}</strong> • Kính lúp 3×3 tại ô <strong>(${scanRow + 1}, ${scanCol + 1})</strong></div>
        <div>Nhận diện hình học: <strong>${outLabels[best]} (${(pat.probs[best] * 100).toFixed(0)}%)</strong></div>
        <div class="meter-bar"><div class="meter-fill" style="width:${(pat.probs[best] * 100).toFixed(0)}%"></div></div>
      `;

      return { nodes, edges, planes3d, maxWaveStage: 3.5, isDynamicPerFrame: true, readoutHtml };
    }
  };

  // ============================================================================
  // CẤP ĐỘ 4: MẠNG HỒI QUY & BỘ NHỚ (RNN / LSTM) — DÒNG CHẢY THỜI GIAN
  // ============================================================================
  const rnnSequences = {
    rain: {
      tokens: ["Trời", "nhiều", "mây", "đen", "sắp"],
      memoryLevels: [0.25, 0.42, 0.68, 0.86, 0.95],
      gateNotes: [
        "Ghi nhận chủ ngữ 'Trời'",
        "Tăng mức độ bằng từ 'nhiều'",
        "Cộng thêm hình ảnh 'mây'",
        "Nhấn mạnh dấu hiệu 'mây đen'",
        "Kích hoạt dự báo sự việc sắp xảy ra"
      ],
      prediction: "mưa!",
      confidence: 0.93
    },
    hungry: {
      tokens: ["Học", "xong", "bụng", "đói", "muốn"],
      memoryLevels: [0.22, 0.35, 0.65, 0.89, 0.96],
      gateNotes: [
        "Bối cảnh vừa học bài",
        "Hoàn tất hành động trước",
        "Chuyển chú ý sang 'bụng'",
        "Ký ức 'bụng đói' tăng vọt",
        "Sẵn sàng dự đoán hành động tiếp theo"
      ],
      prediction: "ăn cơm!",
      confidence: 0.95
    }
  };

  const rnnModel = {
    id: "rnn",
    level: 4,
    shortName: "Bộ Nhớ Chuỗi (LSTM)",
    subtitle: "Trí nhớ nối tiếp theo thời gian",
    title: "Cấp độ 4: Mạng Hồi Quy Có Bộ Nhớ (RNN / LSTM)",
    complexity: "Khá • Xoắn ốc thời gian",
    defaultCam3D: { yaw: -0.52, pitch: 0.3, zoom: 0.96 },
    summary:
      "Các mạng trước đó 'đọc xong là quên ngay'. Để hiểu câu văn hay giai điệu âm nhạc, mạng LSTM tạo ra một 'Dòng sông ký ức' (Cell State) chảy xuyên từ bước thời gian trước sang bước sau, có các cổng thông minh quyết định nên nhớ gì và quên gì.",
    steps: [
      "<strong>Đọc tuần tự từng từ (t₁ → t₅):</strong> Từ vựng đi vào từng bước theo đúng thứ tự thời gian.",
      "<strong>Cổng Nhớ & Cổng Quên (Gates):</strong> Lọc bỏ từ ít quan trọng, giữ lại thông tin cốt lõi đưa lên đường cao tốc ký ức.",
      "<strong>Tích lũy ngữ cảnh:</strong> Càng về cuối câu, trí nhớ càng đầy đủ để đoán chính xác từ tiếp theo."
    ],
    analogy:
      "Giống như khi bạn đọc truyện trinh thám từng trang: bạn không nhớ từng dấu phẩy, nhưng luôn giữ một 'cuốn sổ tóm tắt' trong đầu để hiểu trang tiếp theo đang nói về ai.",
    state: {
      seq: "rain"
    },
    controls: [
      {
        type: "presets",
        key: "seq",
        label: "Chọn câu văn để xem ký ức tích lũy qua từng từ:",
        options: [
          { value: "rain", label: "Câu: Trời nhiều mây đen sắp..." },
          { value: "hungry", label: "Câu: Học xong bụng đói muốn..." }
        ]
      }
    ],
    buildGraph(state) {
      const s = rnnSequences[state.seq] || rnnSequences.rain;
      const nodes = [];
      const edges = [];

      s.tokens.forEach((word, t) => {
        const x2d = -255 + t * 108;
        const angle = t * 0.95 - 1.6;
        const radius3d = 105;
        const x3d = -235 + t * 102;
        const yHelix = Math.sin(angle) * radius3d;
        const zHelix = Math.cos(angle) * radius3d;
        const mem = s.memoryLevels[t];

        const wId = `word_${t}`;
        const gId = `gate_${t}`;
        const mId = `mem_${t}`;

        // Từ đầu vào
        nodes.push({
          id: wId,
          label: `"${word}"`,
          sublabel: `Bước thời gian t${t + 1}`,
          role: "Từ vựng đi vào tại thời điểm hiện tại",
          activation: 0.78,
          displayValue: `t${t + 1}`,
          radius: 16,
          colorKey: "cyan",
          waveStage: t * 0.75,
          pos2d: { x: x2d, y: 118, z: 0 },
          pos3d: { x: x3d, y: yHelix * 0.95 + 55, z: zHelix }
        });

        // Cổng lọc LSTM (Forget/Input Gate)
        nodes.push({
          id: gId,
          label: `Cổng lọc t${t + 1}`,
          sublabel: s.gateNotes[t],
          role: "Cổng LSTM chọn lọc thông tin đáng nhớ từ từ mới + ký ức cũ",
          activation: clamp(mem * 0.9, 0.3, 1),
          radius: 14,
          colorKey: "indigo",
          waveStage: t * 0.75 + 0.25,
          pos2d: { x: x2d, y: 20, z: 0 },
          pos3d: { x: x3d, y: yHelix * 0.45, z: zHelix * 0.55 }
        });

        // Trạng thái ký ức (Cell / Hidden State Highway)
        nodes.push({
          id: mId,
          label: `Ký ức h${t + 1}`,
          sublabel: `Độ giàu ngữ cảnh: ${(mem * 100).toFixed(0)}%`,
          role: "Dòng chảy trí nhớ ngắn hạn truyền sang từ kế tiếp",
          activation: mem,
          displayValue: `${(mem * 100).toFixed(0)}%`,
          radius: 19,
          isCore: t === 4,
          colorKey: mem > 0.75 ? "emerald" : "amber",
          waveStage: t * 0.75 + 0.45,
          pos2d: { x: x2d, y: -88, z: 0 },
          pos3d: { x: x3d, y: -65 + Math.sin(angle) * 28, z: zHelix * 0.25 }
        });

        edges.push({
          from: wId,
          to: gId,
          weight: 0.9,
          activeStrength: 0.75,
          colorKey: "cyan",
          waveStage: t * 0.75
        });

        edges.push({
          from: gId,
          to: mId,
          weight: 0.95,
          activeStrength: mem,
          colorKey: "indigo",
          waveStage: t * 0.75 + 0.25
        });

        if (t > 0) {
          // Đường cao tốc ký ức nối bước trước -> bước sau
          edges.push({
            from: `mem_${t - 1}`,
            to: mId,
            weight: 1.3,
            activeStrength: mem,
            colorKey: "emerald",
            waveStage: (t - 1) * 0.75 + 0.5,
            curveHeight2d: -24
          });
          // Nhánh phản hồi trạng thái ẩn về cổng kế tiếp
          edges.push({
            from: `mem_${t - 1}`,
            to: gId,
            weight: 0.75,
            activeStrength: mem * 0.7,
            colorKey: "amber",
            waveStage: (t - 1) * 0.75 + 0.55
          });
        }
      });

      // Đầu ra dự đoán từ tiếp theo
      nodes.push({
        id: "rnn_out",
        label: `→ "${s.prediction}"`,
        sublabel: `Độ tin cậy: ${(s.confidence * 100).toFixed(0)}%`,
        role: "Từ tiếp theo được dự đoán dựa trên toàn bộ ký ức tích lũy",
        activation: s.confidence,
        displayValue: `${(s.confidence * 100).toFixed(0)}%`,
        radius: 25,
        colorKey: "emerald",
        waveStage: 3.9,
        pos2d: { x: 272, y: -88, z: 0 },
        pos3d: { x: 268, y: -50, z: 0 }
      });

      edges.push({
        from: "mem_4",
        to: "rnn_out",
        weight: 1.4,
        activeStrength: s.confidence,
        colorKey: "emerald",
        waveStage: 3.6
      });

      const readoutHtml = `
        <div>Chuỗi đang đọc: <strong>"${s.tokens.join(" ")}"</strong> → Dự đoán: <strong>"${s.prediction}" (${(s.confidence * 100).toFixed(0)}%)</strong></div>
        <div>Ký ức tăng dần qua từng bước: 25% → 42% → 68% → 86% → <strong>95%</strong></div>
        <div class="meter-bar"><div class="meter-fill" style="width:${(s.confidence * 100).toFixed(0)}%"></div></div>
      `;

      return { nodes, edges, planes3d: [], maxWaveStage: 4.5, readoutHtml };
    }
  };

  // ============================================================================
  // CẤP ĐỘ 5: TRANSFORMER & SELF-ATTENTION — NỀN TẢNG CỦA GPT & GEMINI
  // ============================================================================
  const transformerCases = {
    tired: {
      sentence: 'Con mèo không qua đường vì "nó" quá mệt',
      tokens: ["Con mèo", "không", "qua", "đường", "vì", "nó", "quá mệt"],
      // Từ "nó" (index 5) chú ý mạnh vào "Con mèo" (0) và "quá mệt" (6)
      focusLinks: [
        { from: 5, to: 0, w: 0.94, head: "cyan", desc: "Đầu chú ý 1 (Quy chiếu): 'nó' chính là 'Con mèo'" },
        { from: 5, to: 6, w: 0.86, head: "amber", desc: "Đầu chú ý 2 (Tính chất): vì 'quá mệt' (chỉ sinh vật)" },
        { from: 5, to: 4, w: 0.48, head: "indigo", desc: "Đầu chú ý 3 (Quan hệ nhân quả): nối qua từ 'vì'" },
        { from: 6, to: 0, w: 0.72, head: "emerald", desc: "Liên kết chéo: trạng thái 'mệt' thuộc về 'Con mèo'" },
        { from: 2, to: 3, w: 0.62, head: "indigo", desc: "Cụm động từ: 'qua' → 'đường'" }
      ],
      resolution: '"nó" = Con mèo (92%)'
    },
    wide: {
      sentence: 'Con mèo không qua đường vì "nó" quá rộng',
      tokens: ["Con mèo", "không", "qua", "đường", "vì", "nó", "quá rộng"],
      // Chỉ đổi 1 từ cuối thành "quá rộng", tia Attention của "nó" lập tức đổi sang "đường" (3)!
      focusLinks: [
        { from: 5, to: 3, w: 0.95, head: "cyan", desc: "Đầu chú ý 1 (Quy chiếu): 'nó' bây giờ là 'con đường'!" },
        { from: 5, to: 6, w: 0.88, head: "amber", desc: "Đầu chú ý 2 (Tính chất): 'quá rộng' mô tả kích thước đường" },
        { from: 5, to: 4, w: 0.46, head: "indigo", desc: "Đầu chú ý 3 (Nhân quả): giải thích lý do 'vì'" },
        { from: 6, to: 3, w: 0.76, head: "emerald", desc: "Liên kết chéo: 'quá rộng' khớp ngữ nghĩa với 'đường'" },
        { from: 0, to: 2, w: 0.58, head: "indigo", desc: "Chủ ngữ - hành động: 'Con mèo' không 'qua'" }
      ],
      resolution: '"nó" = Con đường (94%)'
    }
  };

  const transformerModel = {
    id: "transformer",
    level: 5,
    shortName: "Transformer",
    subtitle: "Cơ chế Tự chú ý (Attention)",
    title: "Cấp độ 5: Kiến Trúc Transformer & Self-Attention",
    complexity: "Nâng cao • Nền tảng LLM hiện đại",
    defaultCam3D: { yaw: -0.45, pitch: 0.36, zoom: 0.96 },
    summary:
      "Bước ngoặt tạo nên ChatGPT và Gemini! Thay vì đọc chậm từng từ như RNN, Transformer nhìn TOÀN BỘ câu cùng lúc. Nhờ cơ chế 'Self-Attention' (Tự chú ý), mỗi từ phóng các tia sáng tìm đến những từ liên quan nhất với nó dù cách xa nhau.",
    steps: [
      "<strong>Nhìn song song toàn câu:</strong> Tất cả các từ được nạp vào cùng một lúc, không phải chờ đợi nhau.",
      "<strong>Đa đầu chú ý (Multi-Head Attention):</strong> Hãy thử bấm đổi giữa 'quá mệt' và 'quá rộng' ở bảng bên cạnh — bạn sẽ thấy từ 'nó' lập tức bẻ lái tia sáng chú ý từ 'Con mèo' sang 'đường'!",
      "<strong>Mạng suy diễn (Feed-Forward):</strong> Gom các mối liên hệ ngữ cảnh lên tháp nơ-ron phía trên để hiểu trọn vẹn ý nghĩa sâu xa."
    ],
    analogy:
      "Giống như một cuộc họp bàn tròn nơi mọi người đều nhìn thấy nhau trực tiếp: khi nghe chữ 'nó', mắt bạn lập tức liếc sang chữ 'quá mệt' rồi chiếu thẳng về 'Con mèo' trong tích tắc!",
    state: {
      variant: "tired",
      viewMode: "all"
    },
    controls: [
      {
        type: "presets",
        key: "variant",
        label: "Đổi đúng 1 từ cuối câu để xem AI đổi hướng suy nghĩ:",
        options: [
          { value: "tired", label: '...vì "nó" quá MỆT' },
          { value: "wide", label: '...vì "nó" quá RỘNG' }
        ]
      },
      {
        type: "presets",
        key: "viewMode",
        label: "Hiển thị các đầu chú ý (Attention Heads):",
        options: [
          { value: "all", label: "Đa đầu chú ý (Đầy đủ)" },
          { value: "pronoun", label: 'Chỉ soi từ "nó"' }
        ]
      }
    ],
    buildGraph(state) {
      const c = transformerCases[state.variant] || transformerCases.tired;
      const nodes = [];
      const edges = [];
      const nTok = c.tokens.length;

      // 1. Tầng Token Embeddings (Vòng tròn bàn tròn trong 3D, hàng ngang ở 2D)
      c.tokens.forEach((tok, i) => {
        const x2d = (i - (nTok - 1) / 2) * 88;
        const ang = (i / nTok) * Math.PI * 2 - Math.PI / 2;
        const rRing = 175;
        const isPronoun = i === 5;
        const isResolvedTarget = (state.variant === "tired" && i === 0) || (state.variant === "wide" && i === 3);

        nodes.push({
          id: `tok_${i}`,
          label: tok,
          sublabel: isPronoun ? "Đại từ cần giải mã ngữ cảnh" : `Token vị trí #${i + 1}`,
          role: "Tầng Nhúng Từ Vựng + Vị Trí (Token + Positional Embedding)",
          activation: isPronoun ? 1.0 : isResolvedTarget ? 0.92 : 0.58,
          radius: isPronoun ? 20 : isResolvedTarget ? 18 : 14,
          isCore: isPronoun,
          colorKey: isPronoun ? "amber" : isResolvedTarget ? "cyan" : "indigo",
          waveStage: 0,
          pos2d: { x: x2d, y: 132, z: 0 },
          pos3d: { x: Math.cos(ang) * rRing, y: 112, z: Math.sin(ang) * rRing }
        });
      });

      // Các vòm cung Self-Attention giữa các từ
      c.focusLinks.forEach((lnk) => {
        if (state.viewMode === "pronoun" && lnk.from !== 5) return;
        const dist = Math.abs(lnk.from - lnk.to);
        edges.push({
          from: `tok_${lnk.from}`,
          to: `tok_${lnk.to}`,
          weight: lnk.w,
          activeStrength: lnk.w,
          colorKey: lnk.head,
          waveStage: 0.4,
          isAttention: true,
          curveHeight2d: -38 - dist * 22,
          arcLift3d: 75 + dist * 16
        });
      });

      // 2. Tầng Biểu diễn Ngữ Cảnh (Contextualized Representations)
      const ctxCount = 5;
      for (let k = 0; k < ctxCount; k++) {
        const x2d = (k - (ctxCount - 1) / 2) * 105;
        const ang = (k / ctxCount) * Math.PI * 2 - Math.PI / 2;
        nodes.push({
          id: `ctx_${k}`,
          label: `Ngữ cảnh ${k + 1}`,
          sublabel: "Sau khi trộn thông tin Attention",
          role: "Tầng Add & Norm + Feed-Forward: Hiểu mối quan hệ giữa các từ",
          activation: k === 2 || k === 3 ? 0.9 : 0.65,
          radius: 14,
          colorKey: "cyan",
          waveStage: 1.5,
          pos2d: { x: x2d, y: -35, z: 0 },
          pos3d: { x: Math.cos(ang) * 105, y: -15, z: Math.sin(ang) * 105 }
        });

        c.tokens.forEach((_, ti) => {
          if ((ti + k) % 2 === 0 || ti === 5) {
            edges.push({
              from: `tok_${ti}`,
              to: `ctx_${k}`,
              weight: 0.7,
              activeStrength: ti === 5 ? 0.78 : 0.32,
              colorKey: ti === 5 ? "amber" : "indigo",
              waveStage: 1.1,
              hideIfWeak: ti !== 5 && (ti + k) % 3 !== 0
            });
          }
        });
      }

      // 3. Đỉnh hiểu ngữ nghĩa sâu (Deep Semantic Output)
      nodes.push({
        id: "tf_out",
        label: c.resolution,
        sublabel: "Hiểu chính xác đại từ trong ngữ cảnh",
        role: "Đầu ra giải mã của khối Transformer",
        activation: 0.95,
        displayValue: "94%",
        radius: 24,
        colorKey: "emerald",
        waveStage: 2.5,
        pos2d: { x: 0, y: -148, z: 0 },
        pos3d: { x: 0, y: -138, z: 0 }
      });

      for (let k = 0; k < ctxCount; k++) {
        edges.push({
          from: `ctx_${k}`,
          to: "tf_out",
          weight: 1.0,
          activeStrength: 0.82,
          colorKey: "emerald",
          waveStage: 2.0
        });
      }

      const planes3d = [
        { type: "ringHorizontal", y: 112, radius: 175, colorKey: "indigo", label: "Vòng Từ Vựng" },
        { type: "ringHorizontal", y: -15, radius: 105, colorKey: "cyan", label: "Tầng Ngữ Cảnh" }
      ];

      const readoutHtml = `
        <div>Câu đang xét: <strong>${c.sentence}</strong></div>
        <div>Kết quả Self-Attention giải mã: <strong>${c.resolution}</strong></div>
        <div class="meter-bar"><div class="meter-fill" style="width:94%"></div></div>
      `;

      return { nodes, edges, planes3d, maxWaveStage: 3.3, readoutHtml };
    }
  };

  // ============================================================================
  // CẤP ĐỘ 6: ĐẠI MÔ HÌNH SUY LUẬN (MIXTURE OF EXPERTS + CHAIN-OF-THOUGHT)
  // ============================================================================
  const moeTasks = {
    math: {
      prompt: "Giải bài toán đố Logic",
      activeExperts: [0, 2], // Toán học & Logic
      cotSteps: ["1. Tách giả thiết", "2. Lập phương trình", "3. Thử lại nghiệm"],
      answer: "Đáp án đã kiểm chứng ✓"
    },
    linux: {
      prompt: "Viết lệnh Arch Linux",
      activeExperts: [1, 2], // Lập trình & Logic
      cotSteps: ["1. Xác định gói", "2. Kiểm tra cờ lệnh", "3. Đảm bảo an toàn"],
      answer: "Lệnh chuẩn & Giải thích ✓"
    },
    poem: {
      prompt: "Sáng tác thơ lục bát",
      activeExperts: [3, 4], // Ngôn ngữ & Sáng tạo
      cotSteps: ["1. Chọn tứ thơ", "2. Hiệp vần sáu-tám", "3. Chuốt nhịp điệu"],
      answer: "Bài thơ hoàn chỉnh ✓"
    }
  };

  const expertClusters = [
    { name: "Chuyên gia Toán học", color: "cyan" },
    { name: "Chuyên gia Lập trình", color: "emerald" },
    { name: "Chuyên gia Logic", color: "indigo" },
    { name: "Chuyên gia Ngôn ngữ", color: "amber" },
    { name: "Chuyên gia Sáng tạo", color: "rose" }
  ];

  const moeModel = {
    id: "moe_reasoning",
    level: 6,
    shortName: "MoE + Suy Luận",
    subtitle: "Não đa chuyên gia & Tự phản biện",
    title: "Cấp độ 6: Bộ Não Đa Chuyên Gia (MoE) & Chuỗi Suy Nghĩ",
    complexity: "Phức tạp nhất • AI thế hệ mới",
    defaultCam3D: { yaw: -0.58, pitch: 0.28, zoom: 0.94 },
    summary:
      "Các mô hình AI khổng lồ hiện đại không bật toàn bộ hàng trăm tỷ nơ-ron cùng lúc (vì quá tốn năng lượng). Thay vào đó, một 'Bộ điều phối' (Router) đọc câu hỏi rồi chỉ đánh thức đúng 2 cụm Chuyên gia giỏi nhất (Mixture-of-Experts), sau đó chạy vòng lặp 'Suy nghĩ từng bước & Tự kiểm tra' (Chain-of-Thought) trước khi trả lời!",
    steps: [
      "<strong>Bộ điều phối (Router):</strong> Phân tích đề bài và định tuyến năng lượng tới đúng các vùng não chuyên môn.",
      "<strong>Kích hoạt thưa (Sparse Experts):</strong> Chỉ các cụm chuyên gia phù hợp bừng sáng rực rỡ, các cụm khác nghỉ ngơi tiết kiệm năng lượng.",
      "<strong>Vòng lặp Chuỗi suy nghĩ (Reasoning Loop):</strong> Các nơ-ron tự đặt giả thuyết, lập luận và kiểm tra chéo lỗi sai trước khi phát ra câu trả lời."
    ],
    analogy:
      "Giống như một bệnh viện đầu ngành: Lễ tân (Router) nghe triệu chứng rồi mời đúng 2 bác sĩ chuyên khoa giỏi nhất hội chẩn nhiều vòng (Chuỗi suy nghĩ) để chốt phác đồ chính xác nhất.",
    state: {
      task: "linux"
    },
    controls: [
      {
        type: "presets",
        key: "task",
        label: "Giao thử nhiệm vụ khác nhau để xem vùng não nào thức dậy:",
        options: [
          { value: "linux", label: "Nhiệm vụ: Viết lệnh Linux" },
          { value: "math", label: "Nhiệm vụ: Giải toán Logic" },
          { value: "poem", label: "Nhiệm vụ: Làm thơ lục bát" }
        ]
      }
    ],
    buildGraph(state) {
      const t = moeTasks[state.task] || moeTasks.linux;
      const nodes = [];
      const edges = [];

      // 1. Đầu vào câu hỏi & Router điều phối
      nodes.push({
        id: "moe_in",
        label: t.prompt,
        sublabel: "Yêu cầu từ người dùng",
        role: "Đầu vào câu hỏi (Prompt Embedding)",
        activation: 0.95,
        radius: 19,
        colorKey: "cyan",
        waveStage: 0,
        pos2d: { x: -280, y: 0, z: 0 },
        pos3d: { x: -270, y: 0, z: 0 }
      });

      nodes.push({
        id: "router",
        label: "Router Điều Phối",
        sublabel: "Chọn 2/5 cụm chuyên gia",
        role: "Mạng Gating Router: Quyết định vùng chuyên gia nào cần kích hoạt",
        activation: 0.98,
        isCore: true,
        radius: 23,
        colorKey: "amber",
        waveStage: 0.7,
        pos2d: { x: -165, y: 0, z: 0 },
        pos3d: { x: -155, y: 0, z: 0 }
      });

      edges.push({
        from: "moe_in",
        to: "router",
        weight: 1.3,
        activeStrength: 0.95,
        colorKey: "cyan",
        waveStage: 0
      });

      // 2. 5 Cụm chuyên gia (mỗi cụm 4 nơ-ron tạo thành hình tứ diện trong 3D)
      const tetraOffsets = [
        { dx: -14, dy: -12, dz: -14 },
        { dx: 15, dy: -10, dz: 14 },
        { dx: 0, dy: 14, dz: -12 },
        { dx: 4, dy: 8, dz: 16 }
      ];

      expertClusters.forEach((exp, cIdx) => {
        const isActive = t.activeExperts.includes(cIdx);
        const yCenter2d = (cIdx - 2) * 76;
        const ang3d = (cIdx / 5) * Math.PI * 2 - Math.PI / 2;
        const rCluster = 135;
        const cy3d = Math.sin(ang3d) * rCluster;
        const cz3d = Math.cos(ang3d) * rCluster;

        const cNodeIds = [];
        for (let m = 0; m < 4; m++) {
          const nid = `exp_${cIdx}_${m}`;
          cNodeIds.push(nid);
          const off = tetraOffsets[m];
          nodes.push({
            id: nid,
            label: m === 0 ? exp.name : `${exp.name} #${m + 1}`,
            sublabel: isActive ? "ĐANG KÍCH HOẠT MẠNH (Selected Expert)" : "Đang nghỉ tiết kiệm năng lượng",
            role: `Tiểu mạng nơ-ron thuộc cụm ${exp.name}`,
            activation: isActive ? 0.92 : 0.1,
            hideLabelUnlessFirst: m !== 0,
            radius: m === 0 ? (isActive ? 14 : 9) : isActive ? 9.5 : 6.5,
            colorKey: isActive ? exp.color : "muted",
            waveStage: 1.5,
            pos2d: { x: -18 + off.dx * 1.15, y: yCenter2d + off.dy * 0.95, z: 0 },
            pos3d: { x: -15 + off.dx * 1.3, y: cy3d + off.dy * 1.35, z: cz3d + off.dz * 1.35 }
          });
        }

        // Liên kết nội bộ trong cụm chuyên gia
        for (let a = 0; a < 4; a++) {
          for (let b = a + 1; b < 4; b++) {
            edges.push({
              from: cNodeIds[a],
              to: cNodeIds[b],
              weight: 0.8,
              activeStrength: isActive ? 0.78 : 0.05,
              colorKey: isActive ? exp.color : "muted",
              waveStage: 1.55,
              noPulses: !isActive
            });
          }
        }

        // Router nối tới tâm mỗi cụm
        edges.push({
          from: "router",
          to: cNodeIds[0],
          weight: isActive ? 1.25 : 0.15,
          activeStrength: isActive ? 0.95 : 0.06,
          colorKey: isActive ? exp.color : "muted",
          waveStage: 0.85,
          noPulses: !isActive
        });
      });

      // 3. Vòng lặp Chuỗi Suy Nghĩ (Chain-of-Thought: 3 bước tam giác suy ngẫm)
      const cotCoords2d = [
        { x: 125, y: -78 },
        { x: 165, y: 10 },
        { x: 125, y: 88 }
      ];
      const cotCoords3d = [
        { x: 135, y: -68, z: -45 },
        { x: 158, y: 12, z: 62 },
        { x: 135, y: 74, z: -28 }
      ];

      t.cotSteps.forEach((stepName, sIdx) => {
        const cid = `cot_${sIdx}`;
        nodes.push({
          id: cid,
          label: stepName,
          sublabel: `Bước suy luận #${sIdx + 1} (Chain-of-Thought)`,
          role: "Khối Suy Ngẫm Nội Tâm: Tự phân tích và kiểm tra chéo trước khi nói",
          activation: 0.9,
          radius: 15,
          colorKey: sIdx === 2 ? "emerald" : "indigo",
          waveStage: 2.3 + sIdx * 0.45,
          pos2d: { x: cotCoords2d[sIdx].x, y: cotCoords2d[sIdx].y, z: 0 },
          pos3d: cotCoords3d[sIdx]
        });
      });

      // Nối các chuyên gia đang bật sang Chuỗi suy nghĩ
      t.activeExperts.forEach((cIdx) => {
        const col = expertClusters[cIdx].color;
        edges.push({
          from: `exp_${cIdx}_1`,
          to: "cot_0",
          weight: 1.0,
          activeStrength: 0.85,
          colorKey: col,
          waveStage: 1.9
        });
        edges.push({
          from: `exp_${cIdx}_2`,
          to: "cot_1",
          weight: 0.95,
          activeStrength: 0.8,
          colorKey: col,
          waveStage: 2.0
        });
      });

      // Vòng lặp tự suy ngẫm 0 -> 1 -> 2 -> vòng phản biện lại 0
      edges.push({ from: "cot_0", to: "cot_1", weight: 1.1, activeStrength: 0.9, colorKey: "indigo", waveStage: 2.4 });
      edges.push({ from: "cot_1", to: "cot_2", weight: 1.1, activeStrength: 0.9, colorKey: "emerald", waveStage: 2.85 });
      edges.push({
        from: "cot_2",
        to: "cot_0",
        weight: 0.85,
        activeStrength: 0.68,
        colorKey: "amber",
        waveStage: 3.2,
        curveHeight2d: 34,
        isAttention: true,
        arcLift3d: 45
      });

      // 4. Câu trả lời cuối cùng
      nodes.push({
        id: "moe_out",
        label: t.answer,
        sublabel: "Kết quả sau khi suy luận sâu",
        role: "Đầu ra câu trả lời đã qua chọn lọc chuyên gia & tự kiểm chứng",
        activation: 0.97,
        displayValue: "98%",
        radius: 24,
        colorKey: "emerald",
        waveStage: 3.7,
        pos2d: { x: 278, y: 8, z: 0 },
        pos3d: { x: 272, y: 5, z: 0 }
      });

      edges.push({
        from: "cot_2",
        to: "moe_out",
        weight: 1.35,
        activeStrength: 0.95,
        colorKey: "emerald",
        waveStage: 3.4
      });

      const planes3d = [
        { type: "ring", x: -15, radius: 145, colorKey: "indigo", label: "Vòng 5 Cụm Chuyên Gia (MoE)" }
      ];

      const activeNames = t.activeExperts.map((i) => expertClusters[i].name).join(" + ");
      const readoutHtml = `
        <div>Đang bật: <strong>${activeNames}</strong> (Tiết kiệm 60% nơ-ron nghỉ!)</div>
        <div>Chuỗi suy nghĩ: ${t.cotSteps.join(" → ")}</div>
        <div class="meter-bar"><div class="meter-fill" style="width:98%"></div></div>
      `;

      return { nodes, edges, planes3d, maxWaveStage: 4.4, readoutHtml };
    }
  };

  return [perceptronModel, mlpModel, cnnModel, rnnModel, transformerModel, moeModel];
})();
