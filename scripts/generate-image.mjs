#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiDardo.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `midardo-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs anti-similarity specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/midardo-images";
const TOKEN = process.env.MIDARDO_IMG_TOKEN || "midardo-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level editorial game room framing with shallow background depth",
  "50mm tight close-up highlighting brushed tungsten barrel grooves and sisal fiber texture",
  "45-degree diagonal overhead flat-lay on dark slate and warm walnut tabletop",
  "three-quarter elevated architectural shot along a wooden slatted dart wall",
  "85mm crisp macro portrait lens focusing on razor-thin staple-free spider wire and dart tips",
  "low-angle dynamic interior shot capturing 360-degree halo lighting and wall surround",
  "clean side-profile tabletop perspective emphasizing precision flight and shaft geometry",
  "horizontal editorial lifestyle view inside a modern European living room corner",
  "tight front-facing symmetrical shot centered on the crimson triple-twenty zone",
  "angled bench-side composition next to a dark leather dart case and chalk scoreboard",
];

const LIGHTINGS = [
  "crisp shadow-free 5000K circular ring light with clean metallic speculars",
  "warm tungsten pub wall sconce balanced with soft ambient room light",
  "soft diffused afternoon window daylight revealing natural matte sisal grain",
  "dramatic side-lighting accentuating deep knurled barrel cuts and polished steel tips",
  "subtle evening cinema lighting with rich warm walnut and cool slate contrast",
  "bright clean daylight over an airy Scandinavian apartment interior",
  "directional studio softbox illumination creating rich depth without harsh glare",
];

const SETTINGS = [
  "modern Spanish apartment game corner with matte charcoal plaster wall",
  "warm dark walnut slatted wood accent wall in a refined home den",
  "classic British-inspired dark timber pub wall with subtle brass accents",
  "minimalist Scandinavian living room with pale oak flooring and cream walls",
  "contemporary game room workbench surfaced in textured brushed dark slate",
  "cozy home studio corner with matte sage painted wall and oak shelf",
  "sleek urban loft brick-and-plaster wall beside a dark leather armchair",
  "bright sunlit home recreation nook next to a tall framed window",
  "refined dark graphite wall mounted with a clean matte black foam surround",
  "editorial wooden table lined with dark wool felt mat and precision dart gear",
];

const PALETTES = [
  "crimson red, matte obsidian, natural cream sisal, brushed steel",
  "warm walnut brown, charcoal slate, deep emerald green, ivory",
  "anodized graphite, cobalt accent glow, matte black, soft parchment",
  "brushed titanium, muted bronze ochre, dark espresso, warm off-white",
  "deep slate grey, scarlet red highlight, pale oak wood, crisp silver",
  "smoked timber, satin black, subtle amber tungsten light, clean bone white",
  "charcoal felt, metallic tungsten silver, forest green, terracotta accent",
  "matte carbon, crimson highlight, warm stone grey, natural sisal",
  "midnight graphite, subtle metallic violet sheen, walnut, soft cream",
  "warm sandstone plaster, matte black EVA, crimson bullseye, brushed chrome",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImagesOnDisk() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function buildUniquePromptParts(item, index, usedPrompts) {
  const usedSignatures = new Set(usedPrompts.map((u) => u.signature));
  let chosen = null;

  for (let offset = 0; offset < 120; offset++) {
    const aIdx = (index + offset) % CAMERA_ANGLES.length;
    const lIdx = (index * 3 + offset + 1) % LIGHTINGS.length;
    const sIdx = (index * 5 + offset + 2) % SETTINGS.length;
    const pIdx = (index * 7 + offset + 3) % PALETTES.length;
    const signature = `${aIdx}-${lIdx}-${sIdx}-${pIdx}`;
    if (!usedSignatures.has(signature) || offset === 119) {
      chosen = {
        angle: CAMERA_ANGLES[aIdx],
        lighting: LIGHTINGS[lIdx],
        setting: SETTINGS[sIdx],
        palette: PALETTES[pIdx],
        signature,
      };
      break;
    }
  }

  const subject = item.uniqueVisualBrief || item.title;
  const action = "authentically staged for photorealistic darts editorial photography";
  const prompt = `${subject}, ${action}, shot with ${chosen.angle}, ${chosen.lighting}, in a ${chosen.setting}, color palette featuring ${chosen.palette}`;
  return { ...chosen, subject, action, prompt };
}

async function compressUnder100KB(rawBuffer, outPath) {
  let width = 840;
  let height = 560;
  let quality = 78;

  for (let attempt = 0; attempt < 12; attempt++) {
    const outBuf = await sharp(rawBuffer)
      .resize(width, height, { fit: "cover", position: "centre" })
      .webp({ quality, effort: 6 })
      .toBuffer();

    if (outBuf.length < MAX_BYTES) {
      fs.writeFileSync(outPath, outBuf);
      return { bytes: outBuf.length, width, height, quality };
    }
    quality -= 7;
    if (quality < 38) {
      width = Math.round(width * 0.9);
      height = Math.round(height * 0.9);
      quality = 62;
    }
  }
  throw new Error("Could not compress image under 100 KB");
}

async function generateOne(item, index, usedPrompts) {
  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`Refusing image for ${item.slug}: must be transactional with requiresImage=true`);
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
    console.log(`[SKIP] ${item.slug}.webp already exists (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return;
  }

  const currentTotal = countExistingImagesOnDisk();
  if (currentTotal >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${currentTotal}/${MAX_TOTAL_IMAGES} images already exist.`);
  }

  const parts = buildUniquePromptParts(item, index, usedPrompts);

  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-midardo-token": TOKEN,
        },
        body: JSON.stringify({ slug: item.slug, prompt: parts.prompt }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok || !json.b64_json) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      const rawBuf = Buffer.from(json.b64_json, "base64");
      const meta = await compressUnder100KB(rawBuf, outPath);

      const filtered = usedPrompts.filter((u) => u.slug !== item.slug);
      filtered.push({
        slug: item.slug,
        model: "gpt-image-2.5-flare",
        quality: "low",
        subject: parts.subject,
        action: parts.action,
        setting: parts.setting,
        lighting: parts.lighting,
        palette: parts.palette,
        angle: parts.angle,
        signature: parts.signature,
        bytes: meta.bytes,
        width: meta.width,
        height: meta.height,
        createdAt: new Date().toISOString(),
      });
      usedPrompts.length = 0;
      usedPrompts.push(...filtered);
      saveUsedPrompts(usedPrompts);

      console.log(
        `[OK] ${item.slug}.webp -> ${(meta.bytes / 1024).toFixed(1)} KB (${meta.width}x${meta.height}, q=${meta.quality})`
      );
      return;
    } catch (e) {
      lastErr = e;
      console.warn(`[RETRY ${attempt}/3] ${item.slug}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw lastErr;
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage);
  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan requests ${required.length} images, exceeds hard cap ${MAX_TOTAL_IMAGES}`);
  }

  const args = process.argv.slice(2);
  const slugIdx = args.indexOf("--slug");
  const allFlag = args.includes("--all-required");
  const usedPrompts = loadUsedPrompts();

  if (slugIdx >= 0) {
    const slug = args[slugIdx + 1];
    const idx = required.findIndex((r) => r.slug === slug);
    if (idx < 0) throw new Error(`Slug ${slug} not found among required image items`);
    await generateOne(required[idx], idx, usedPrompts);
  } else if (allFlag) {
    console.log(`Generating up to ${required.length}/${MAX_TOTAL_IMAGES} WebP images (< 100 KB)...`);
    // Run in controlled batches of 4 concurrent calls
    for (let i = 0; i < required.length; i += 4) {
      const slice = required.slice(i, i + 4);
      await Promise.all(slice.map((item, off) => generateOne(item, i + off, usedPrompts)));
    }
    console.log(`Done. Total WebP images on disk: ${countExistingImagesOnDisk()}/${MAX_TOTAL_IMAGES}`);
  } else {
    console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
  }
}

main().catch((err) => {
  console.error("IMAGE PIPELINE ERROR:", err.message);
  process.exit(1);
});
