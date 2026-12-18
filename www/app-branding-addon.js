(() => {
  const APP_KEY = "admin";
  const STORAGE_KEY = `bd_polda_branding_${APP_KEY}_v1`;

  const DEFAULT_CFG = {
    appName: "BD Polda Admin",
    logoDataUrl: ""
  };

  const loadCfg = () => {
    try {
      return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
    } catch {
      return { ...DEFAULT_CFG };
    }
  };

  const saveCfg = (cfg) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  };

  const applyBranding = (cfg) => {
    if (cfg.appName) {
      document.title = cfg.appName;
      document.querySelectorAll("[data-app-name], .app-title, .brand-name").forEach((el) => {
        el.textContent = cfg.appName;
      });
    }
    if (cfg.logoDataUrl) {
      document.querySelectorAll("[data-app-logo], .app-logo, .brand-logo img, img.logo").forEach((img) => {
        if (img.tagName === "IMG") img.src = cfg.logoDataUrl;
      });
    }
  };

  const mountUI = () => {
    const cfg = loadCfg();
    applyBranding(cfg);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Logo & Nama";
    btn.style.cssText =
      "position:fixed;right:12px;bottom:12px;z-index:99999;padding:8px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#0f172a;color:#fff;font-size:12px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2)";

    const modal = document.createElement("div");
    modal.style.cssText =
      "display:none;position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.6);align-items:center;justify-content:center;padding:16px";
    modal.innerHTML = `
      <div style="background:#fff;color:#0f172a;width:100%;max-width:360px;border-radius:12px;padding:16px;font-family:sans-serif">
        <h3 style="margin:0 0 12px;font-size:16px">Pengaturan (${APP_KEY.toUpperCase()})</h3>
        <label style="display:block;font-size:12px;margin-bottom:4px">Nama Aplikasi</label>
        <input id="bdCfgName" type="text" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px" />
        <label style="display:block;font-size:12px;margin-bottom:4px">Logo Kustom (PNG/JPG)</label>
        <input id="bdCfgFile" type="file" accept="image/*" style="width:100%;font-size:12px;margin-bottom:10px" />
        <img id="bdCfgPreview" alt="Preview" style="display:none;width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid #e2e8f0;margin-bottom:12px" />
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button id="bdCfgReset" type="button" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;cursor:pointer">Reset</button>
          <button id="bdCfgCancel" type="button" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;cursor:pointer">Batal</button>
          <button id="bdCfgSave" type="button" style="padding:8px 12px;border:0;border-radius:8px;background:#0f172a;color:#fff;cursor:pointer">Simpan</button>
        </div>
      </div>
    `;

    const nameInput = modal.querySelector("#bdCfgName");
    const fileInput = modal.querySelector("#bdCfgFile");
    const preview = modal.querySelector("#bdCfgPreview");
    let pendingLogo = cfg.logoDataUrl;

    const syncModal = () => {
      const cur = loadCfg();
      nameInput.value = cur.appName || "";
      pendingLogo = cur.logoDataUrl || "";
      if (pendingLogo) {
        preview.src = pendingLogo;
        preview.style.display = "block";
      } else {
        preview.style.display = "none";
      }
    };

    fileInput.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        pendingLogo = String(reader.result || "");
        preview.src = pendingLogo;
        preview.style.display = "block";
      };
      reader.readAsDataURL(file);
    });

    btn.addEventListener("click", () => {
      syncModal();
      modal.style.display = "flex";
    });
    modal.querySelector("#bdCfgCancel").addEventListener("click", () => {
      modal.style.display = "none";
    });
    modal.querySelector("#bdCfgReset").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      applyBranding(DEFAULT_CFG);
      syncModal();
    });
    modal.querySelector("#bdCfgSave").addEventListener("click", () => {
      const next = {
        appName: (nameInput.value || "").trim() || DEFAULT_CFG.appName,
        logoDataUrl: pendingLogo || ""
      };
      saveCfg(next);
      applyBranding(next);
      modal.style.display = "none";
    });

    document.body.append(btn, modal);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }
})();
