/**
 * app.js
 * Kết nối giao diện người dùng (thanh chọn cấp độ, thanh trượt trọng số,
 * nút chuyển 2D/3D, tốc độ chuyển động) với bộ dựng hình NeuralStageEngine.
 */

(function () {
  const models = window.AI_MODELS;
  const canvas = document.getElementById("neuralCanvas");
  const tooltipEl = document.getElementById("nodeTooltip");

  const stepperEl = document.getElementById("modelStepper");
  const stageLevelBadge = document.getElementById("stageLevelBadge");
  const stageTitle = document.getElementById("stageTitle");
  const complexityTag = document.getElementById("complexityTag");
  const modelSummary = document.getElementById("modelSummary");
  const thinkingSteps = document.getElementById("thinkingSteps");
  const modelAnalogy = document.getElementById("modelAnalogy");
  const controlsContainer = document.getElementById("modelControls");
  const liveReadout = document.getElementById("liveReadout");

  const btnMode3D = document.getElementById("btnMode3D");
  const cameraBar = document.getElementById("cameraBar");
  const btnAutoRotate = document.getElementById("btnAutoRotate");
  const btnResetCam = document.getElementById("btnResetCam");
  const btnTheme = document.getElementById("btnTheme");

  const btnPlayPause = document.getElementById("btnPlayPause");
  const btnPulseOnce = document.getElementById("btnPulseOnce");
  const speedSlider = document.getElementById("speedSlider");
  const speedLabel = document.getElementById("speedLabel");
  const gestureHint = document.getElementById("gestureHint");

  const engine = new window.NeuralStageEngine(canvas, tooltipEl);
  let currentIndex = 0;

  // Khởi tạo thanh chọn 6 cấp độ
  function renderStepper() {
    stepperEl.innerHTML = "";
    models.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step-tab" + (idx === currentIndex ? " active" : "");
      btn.innerHTML = `
        <span class="step-num">Cấp độ ${m.level}</span>
        <span class="step-name">${m.shortName}</span>
        <span class="step-desc">${m.subtitle}</span>
      `;
      btn.addEventListener("click", () => selectModel(idx));
      stepperEl.appendChild(btn);
    });
  }

  // Sinh thanh trượt & nút chọn mẫu cho từng mô hình
  function renderControls(model) {
    controlsContainer.innerHTML = "";
    model.controls.forEach((ctrl) => {
      const row = document.createElement("div");
      row.className = "ctrl-row";

      if (ctrl.type === "slider") {
        const val = model.state[ctrl.key];
        const header = document.createElement("div");
        header.className = "ctrl-row-label";
        const valSpan = document.createElement("span");
        valSpan.className = "val";
        valSpan.textContent = Number(val).toFixed(2);
        header.innerHTML = `<span>${ctrl.label}</span>`;
        header.appendChild(valSpan);

        const input = document.createElement("input");
        input.type = "range";
        input.min = ctrl.min;
        input.max = ctrl.max;
        input.step = ctrl.step;
        input.value = val;

        input.addEventListener("input", () => {
          const num = parseFloat(input.value);
          model.state[ctrl.key] = num;
          valSpan.textContent = num.toFixed(2);
          engine.rebuildGraph();
        });

        row.appendChild(header);
        row.appendChild(input);
      } else if (ctrl.type === "presets") {
        const header = document.createElement("div");
        header.className = "ctrl-row-label";
        header.innerHTML = `<span>${ctrl.label}</span>`;
        row.appendChild(header);

        const group = document.createElement("div");
        group.className = "preset-group";

        ctrl.options.forEach((opt) => {
          const pBtn = document.createElement("button");
          pBtn.type = "button";
          pBtn.className = "preset-btn" + (model.state[ctrl.key] === opt.value ? " active" : "");
          pBtn.textContent = opt.label;

          pBtn.addEventListener("click", () => {
            model.state[ctrl.key] = opt.value;
            group.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
            pBtn.classList.add("active");
            engine.waveCursor = 0;
            engine.rebuildGraph();
          });
          group.appendChild(pBtn);
        });

        row.appendChild(group);
      }

      controlsContainer.appendChild(row);
    });
  }

  function selectModel(idx) {
    currentIndex = idx;
    const m = models[idx];

    // Cập nhật tab đang chọn
    stepperEl.querySelectorAll(".step-tab").forEach((el, i) => {
      el.classList.toggle("active", i === idx);
    });

    // Cập nhật văn bản giải thích
    stageLevelBadge.textContent = `Cấp độ ${m.level} / ${models.length}`;
    stageTitle.textContent = m.shortName;
    complexityTag.textContent = m.complexity;
    modelSummary.textContent = m.summary;
    thinkingSteps.innerHTML = m.steps.map((s) => `<li>${s}</li>`).join("");
    modelAnalogy.textContent = m.analogy;

    renderControls(m);
    engine.setModel(m, (html) => {
      liveReadout.innerHTML = html;
    });
  }

  // Nút chuyển 2D <-> 3D
  function set3DUI(enable3D) {
    engine.set3DMode(enable3D);
    btnMode3D.querySelectorAll(".mode-pill").forEach((pill) => {
      const isTarget = (pill.dataset.mode === "3d") === enable3D;
      pill.classList.toggle("active", isTarget);
    });
    cameraBar.classList.toggle("visible", enable3D);
    gestureHint.innerHTML = enable3D
      ? "Kéo chuột để <strong>xoay 360°</strong> • Lăn chuột thu phóng • Giữ Shift + kéo để dịch chuyển"
      : "Rê chuột vào nơ-ron để xem vai trò • Bấm <strong>3D Không gian</strong> để xoay 360°";
  }

  btnMode3D.addEventListener("click", () => {
    set3DUI(!engine.is3D);
  });

  btnAutoRotate.addEventListener("click", () => {
    engine.autoRotate = !engine.autoRotate;
    btnAutoRotate.classList.toggle("active", engine.autoRotate);
  });

  btnResetCam.addEventListener("click", () => {
    engine.resetCamera();
  });

  btnTheme.addEventListener("click", () => {
    const isLight = document.documentElement.classList.toggle("light");
    btnTheme.textContent = isLight ? "Giao diện: Sáng" : "Giao diện: Tối";
  });

  btnPlayPause.addEventListener("click", () => {
    engine.playing = !engine.playing;
    btnPlayPause.textContent = engine.playing ? "Tạm dừng" : "Tiếp tục chạy";
  });

  btnPulseOnce.addEventListener("click", () => {
    engine.triggerWave();
    btnPlayPause.textContent = "Tạm dừng";
  });

  speedSlider.addEventListener("input", () => {
    const sp = parseFloat(speedSlider.value);
    engine.speed = sp;
    speedLabel.textContent = `${sp.toFixed(1)}x`;
  });

  // Phím tắt tiện lợi: phím 1..6 đổi cấp độ, phím D đổi 2D/3D, phím Space tạm dừng
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key >= "1" && e.key <= "6") {
      selectModel(parseInt(e.key, 10) - 1);
    } else if (e.key === "d" || e.key === "D") {
      set3DUI(!engine.is3D);
    } else if (e.code === "Space") {
      e.preventDefault();
      btnPlayPause.click();
    }
  });

  renderStepper();
  selectModel(0);
  engine.start();
})();
