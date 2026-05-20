require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const LEMON_API_BASE = "https://api.lemonsqueezy.com";
const ALLOWED_PRODUCT_NAME = "Silent Premium";

if (!process.env.LEMON_API_KEY) {
  console.error("Missing LEMON_API_KEY in .env");
  process.exit(1);
}



app.get("/health", (req, res) => {
  res.json({ ok: true, service: "silent-license-backend" });
});

app.post("/api/license/activate", async (req, res) => {
  try {
    const { licenseKey, instanceName } = req.body || {};

    if (!licenseKey || typeof licenseKey !== "string") {
      return res.status(400).json({
        ok: false,
        error: "Missing license key."
      });
    }

    const body = new URLSearchParams();
    body.set("license_key", licenseKey.trim());
    body.set("instance_name", instanceName || "Silent Chrome Extension");

    const lemonRes = await fetch(`${LEMON_API_BASE}/v1/licenses/activate`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    });

    
const data = await lemonRes.json();

console.log("VALIDATE RAW:", JSON.stringify(data, null, 2));

if (data.meta?.product_name !== ALLOWED_PRODUCT_NAME) {
  return res.status(403).json({
    ok: false,
    isPro: false,
    error: "License does not belong to Silent Premium."
  });
}

if (!lemonRes.ok || data.activated !== true) {
  return res.status(400).json({
    ok: false,
    isPro: false,
    error: data.error || "License activation failed."
  });
}


    if (!lemonRes.ok || data.activated !== true) {
      return res.status(400).json({
        ok: false,
        isPro: false,
        error: data.error || "License activation failed."
      });
    }

    return res.json({
      ok: true,
      isPro: true,
      licenseKey: data.license_key?.key || licenseKey.trim(),
      licenseStatus: data.license_key?.status || null,
      instanceId: data.instance?.id || null,
      instanceName: data.instance?.name || null,
      productName: data.meta?.product_name || null,
      variantName: data.meta?.variant_name || null
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      isPro: false,
      error: "Backend activation error."
    });
  }
});

  
app.post("/api/license/validate", async (req, res) => {
  try {
    const { licenseKey, instanceId } = req.body || {};

    if (!licenseKey || typeof licenseKey !== "string") {
      return res.status(400).json({
        ok: false,
        isPro: false,
        error: "Missing license key."
      });
    }

    const body = new URLSearchParams();
    body.set("license_key", licenseKey.trim());

    if (instanceId) {
      body.set("instance_id", instanceId);
    }

    const lemonRes = await fetch(`${LEMON_API_BASE}/v1/licenses/validate`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    });

    const data = await lemonRes.json();

console.log("VALIDATE RAW:", JSON.stringify(data, null, 2));


    if (data.meta?.product_name !== ALLOWED_PRODUCT_NAME) {
      return res.status(403).json({
        ok: false,
        isPro: false,
        error: "License does not belong to Silent Premium."
      });
    }


    if (!lemonRes.ok || data.valid !== true) {
      return res.status(400).json({
        ok: false,
        isPro: false,
        error: data.error || "License validation failed."
      });
    }

    return res.json({
      ok: true,
      isPro: true,
      valid: true,
      licenseStatus: data.license_key?.status || null,
      productName: data.meta?.product_name || null,
      variantName: data.meta?.variant_name || null
    });

  } catch (err) {
    return res.status(500).json({
      ok: false,
      isPro: false,
      error: "Backend validation error."
    });
  }
});

app.post("/api/license/deactivate", async (req, res) => {
  try {
    const { licenseKey, instanceId } = req.body || {};

    if (!licenseKey || typeof licenseKey !== "string" || !instanceId || typeof instanceId !== "string") {
      return res.status(400).json({
        ok: false,
        error: "Missing license key or instance id."
      });
    }

    const body = new URLSearchParams();
    body.set("license_key", licenseKey.trim());
    body.set("instance_id", instanceId.trim());

    const lemonRes = await fetch(`${LEMON_API_BASE}/v1/licenses/deactivate`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    });

    const data = await lemonRes.json();

    if (!lemonRes.ok || data.deactivated !== true) {
      return res.status(400).json({
        ok: false,
        error: data.error || "License deactivation failed."
      });
    }

    return res.json({
      ok: true,
      deactivated: true
    });

  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: "Backend deactivation error."
    });
  }
});


 app.listen(PORT, () => {
  console.log(`Silent license backend running on port ${PORT}`);
});
