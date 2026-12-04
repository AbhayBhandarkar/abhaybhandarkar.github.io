"""Generate the interactive-figure data for the LEGO blog post.

Runs the real pipeline on a few example infographics: SAM ViT-H at the five
point densities (C0-C4), the six outcomes per configuration, the SAM embedding
(pooled vector + PCA view), and for one image the full component path
(EasyOCR, text-aware filter, CLIP names, glyph inpainting, RGBA crops).

Usage (needs segment_anything, easyocr, transformers, torch, cv2):
    python make_assets.py --sam ~/.cache/sam/sam_vit_h_4b8939.pth
"""
import argparse
import json
import time
from pathlib import Path

import cv2
import numpy as np
import torch
from PIL import Image
from segment_anything import SamAutomaticMaskGenerator, SamPredictor, sam_model_registry

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "assets"
IMAGES = ["healthy", "cycle", "stats"]
EDIT_IMAGE, EDIT_CONFIG = "healthy", 2
POINTS = [8, 16, 24, 32, 40]
LABELS = ["text", "chart", "icon", "logo", "photo", "illustration", "shape", "arrow", "decoration"]


def load(name):
    img = Image.open(HERE / "inputs" / f"{name}.png").convert("RGB")
    s = 1024 / max(img.size)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    return np.array(img)


def mask_path(m):
    cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    parts = []
    for c in cs:
        c = cv2.approxPolyDP(c, 1.2, True).reshape(-1, 2)
        if len(c) < 3:
            continue
        parts.append("M" + "L".join(f"{x} {y}" for x, y in c) + "Z")
    return "".join(parts)


def outcomes(masks, img, t):
    h, w = img.shape[:2]
    edges = cv2.dilate(cv2.Canny(cv2.cvtColor(img, cv2.COLOR_RGB2GRAY), 50, 150), np.ones((7, 7), np.uint8)) > 0
    union = np.zeros((h, w), bool)
    total, near, bpx = 0, 0, 0
    for m in masks:
        seg = m["segmentation"]
        union |= seg
        total += seg.sum()
        b = cv2.morphologyEx(seg.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
        bpx += b.sum()
        near += (b & edges).sum()
    return dict(
        n=len(masks), t=round(t, 2), c=round(union.mean(), 3), b=round(near / max(bpx, 1), 3),
        r=round(union.sum() / max(total, 1), 3),
        s=round(float(np.mean([m["stability_score"] for m in masks])) if masks else 0.0, 3),
    )


def embedding_views(pred, img, name):
    f = pred.features[0].float().cpu().numpy()  # 256 x 64 x 64
    h, w = img.shape[:2]
    vh, vw = round(64 * h / 1024), round(64 * w / 1024)
    v = f[:, :vh, :vw].reshape(256, -1).T
    v = v - v.mean(0)
    _, _, vt = np.linalg.svd(v, full_matrices=False)
    p = v @ vt[:3].T
    p = (p - np.percentile(p, 1, 0)) / (np.percentile(p, 99, 0) - np.percentile(p, 1, 0) + 1e-6)
    p = (np.clip(p, 0, 1) * 255).astype(np.uint8).reshape(vh, vw, 3)
    Image.fromarray(p).resize((vw * 8, vh * 8), Image.NEAREST).save(OUT / f"{name}_embed.png")
    pooled = f.mean((1, 2))
    return [round(float(x), 3) for x in pooled]


def run_image(sam, name):
    img = load(name)
    Image.fromarray(img).save(OUT / f"{name}.jpg", quality=88)
    pred = SamPredictor(sam)
    pred.set_image(img)
    pooled = embedding_views(pred, img, name)
    configs, raw = [], []
    for k, pps in enumerate(POINTS):
        gen = SamAutomaticMaskGenerator(
            sam, points_per_side=pps, pred_iou_thresh=0.82, stability_score_thresh=0.88,
            min_mask_region_area=60, crop_n_layers=0, box_nms_thresh=0.7)
        torch.cuda.synchronize()
        t0 = time.time()
        masks = gen.generate(img)
        torch.cuda.synchronize()
        t = time.time() - t0
        masks.sort(key=lambda m: -m["area"])
        raw.append(masks)
        configs.append(dict(
            k=k, pps=pps, **outcomes(masks, img, t),
            masks=[dict(d=mask_path(m["segmentation"]), p=[round(v) for v in m["point_coords"][0]], a=int(m["area"]))
                   for m in masks]))
        print(name, f"C{k}", configs[-1]["n"], f"{t:.2f}s")
    h, w = img.shape[:2]
    return img, raw, dict(name=name, w=w, h=h, pooled=pooled, configs=configs)


def ocr_boxes(img):
    import easyocr
    reader = easyocr.Reader(["en"], gpu=True, verbose=False)
    out = []
    for quad, text, conf in reader.readtext(img, text_threshold=0.7, low_text=0.4, link_threshold=0.4):
        if conf < 0.30:
            continue
        q = np.array(quad)
        x0, y0 = q.min(0)
        x1, y1 = q.max(0)
        out.append(dict(text=text, conf=round(float(conf), 3), box=[int(x0), int(y0), int(x1), int(y1)]))
    return out


def text_filter(masks, img, text_union):
    h, w = img.shape[:2]
    canvas = h * w
    keep = []
    for m in masks:
        seg = m["segmentation"]
        a = seg.sum() / canvas
        x, y, bw, bh = m["bbox"]
        aspect = max(bw / max(bh, 1), bh / max(bw, 1))
        fill = seg.sum() / max(bw * bh, 1)
        tover = (seg & text_union).sum() / max(seg.sum(), 1)
        main = 0.002 <= a <= 0.65 and aspect <= 8 and fill >= 0.10 and tover <= 0.85
        rescue = 0.0005 <= a < 0.002 and aspect <= 4 and fill >= 0.30 and tover <= 0.40
        if main or rescue:
            keep.append(m)
    keep.sort(key=lambda m: -m["predicted_iou"])
    final = []
    for m in keep:
        s = m["segmentation"]
        drop = False
        for f in final:
            o = f["segmentation"]
            inter = (s & o).sum()
            if inter / max((s | o).sum(), 1) > 0.65:
                drop = True
                break
            small, big = (s, o) if s.sum() < o.sum() else (o, s)
            if small.sum() < 0.8 * big.sum() and (small & big).sum() >= 0.5 * small.sum() and small is s:
                drop = True
                break
        if not drop:
            final = [f for f in final if not (
                f["segmentation"].sum() < 0.8 * s.sum()
                and (f["segmentation"] & s).sum() >= 0.5 * f["segmentation"].sum())]
            final.append(m)
    final.sort(key=lambda m: -m["area"])
    return final


def glyph_mask(img, box):
    x0, y0, x1, y1 = box
    x0, y0 = max(x0 - 1, 0), max(y0 - 1, 0)
    g = cv2.cvtColor(img[y0:y1 + 1, x0:x1 + 1], cv2.COLOR_RGB2GRAY)
    _, th = cv2.threshold(g, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    ink = th == 0 if (th == 0).mean() < 0.5 else th == 255  # ink is the minority class
    full = np.zeros(img.shape[:2], bool)
    full[y0:y1 + 1, x0:x1 + 1] = ink
    return full


def clip_names(crops):
    from transformers import CLIPModel, CLIPProcessor
    model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").eval()
    proc = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
    prompts = [f"a {l} in an infographic" for l in LABELS]
    with torch.no_grad():
        inp = proc(text=prompts, images=crops, return_tensors="pt", padding=True)
        logits = model(**inp).logits_per_image
    return [LABELS[i] for i in logits.argmax(1).tolist()]


def components(img, masks, name, k):
    h, w = img.shape[:2]
    ocr = ocr_boxes(img)
    union = np.zeros((h, w), bool)
    for o in ocr:
        x0, y0, x1, y1 = o["box"]
        union[max(y0 - 4, 0):y1 + 5, max(x0 - 4, 0):x1 + 5] = True
    final = text_filter(masks, img, union)

    # promote words only; the ring icon OCR reads as "0" stays a picture
    chosen = [o for o in ocr if any(ch.isalpha() for ch in o["text"])]
    glyphs = np.zeros((h, w), bool)
    for o in chosen:
        glyphs |= glyph_mask(img, o["box"])
    ink = cv2.dilate(glyphs.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    clean = cv2.inpaint(img, ink, 4, cv2.INPAINT_NS)

    sel = np.zeros((h, w), bool)
    for o in chosen:
        x0, y0, x1, y1 = o["box"]
        sel[max(y0 - 2, 0):y1 + 3, max(x0 - 2, 0):x1 + 3] = True

    comp_dir = OUT / f"{name}_layers"
    comp_dir.mkdir(exist_ok=True)
    crops, layers, support_all = [], [], np.zeros((h, w), bool)
    for i, m in enumerate(final):
        seg = m["segmentation"].copy()
        punched = (seg & sel).sum()
        if 0 < punched < 0.7 * seg.sum():
            seg &= ~sel
        if seg.sum() == 0:
            seg = m["segmentation"].copy()
        support_all |= seg
        ys, xs = np.nonzero(seg)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        rgba = np.dstack([clean[y0:y1, x0:x1], (seg[y0:y1, x0:x1] * 255).astype(np.uint8)])
        Image.fromarray(rgba).save(comp_dir / f"{i:02d}.png", optimize=True)
        white = clean[y0:y1, x0:x1].copy()
        white[~seg[y0:y1, x0:x1]] = 255
        crops.append(Image.fromarray(white))
        layers.append(dict(id=i, x=int(x0), y=int(y0), w=int(x1 - x0), h=int(y1 - y0), a=int(seg.sum())))
    for layer, label in zip(layers, clip_names(crops)):
        layer["label"] = label

    hole = cv2.dilate(support_all.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    bg = cv2.inpaint(clean, hole, 6, cv2.INPAINT_NS)
    Image.fromarray(bg).save(OUT / f"{name}_bg.jpg", quality=88)

    texts = []
    for o in chosen:
        x0, y0, x1, y1 = o["box"]
        g = glyph_mask(img, o["box"])
        color = np.median(img[g], 0).astype(int) if g.any() else np.array([30, 30, 30])
        texts.append(dict(text=o["text"], x=x0, y=y0, w=x1 - x0, h=y1 - y0, conf=o["conf"],
                          color="#%02x%02x%02x" % tuple(color)))

    # stages for the text-promotion stepper, cropped around the first word
    t = max(chosen, key=lambda o: (o["box"][2] - o["box"][0]) * (o["box"][3] - o["box"][1]))
    x0, y0, x1, y1 = t["box"]
    pad = 18
    cy0, cy1, cx0, cx1 = max(y0 - pad, 0), min(y1 + pad, h), max(x0 - pad, 0), min(x1 + pad, w)
    Image.fromarray(img[cy0:cy1, cx0:cx1]).save(OUT / f"{name}_text_0.png")
    gm = glyph_mask(img, t["box"])
    vis = img.copy()
    vis[gm] = (vis[gm] * 0.2 + np.array([230, 57, 70]) * 0.8).astype(np.uint8)
    Image.fromarray(vis[cy0:cy1, cx0:cx1]).save(OUT / f"{name}_text_1.png")
    Image.fromarray(clean[cy0:cy1, cx0:cx1]).save(OUT / f"{name}_text_2.png")

    return dict(config=k, ocr=ocr, layers=layers, texts=texts,
                text_crop=dict(x=cx0, y=cy0, w=cx1 - cx0, h=cy1 - cy0, box=t["box"], text=t["text"]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sam", required=True)
    args = ap.parse_args()
    OUT.mkdir(exist_ok=True)
    sam = sam_model_registry["vit_h"](checkpoint=args.sam).cuda().eval()
    SamAutomaticMaskGenerator(sam, points_per_side=8).generate(load(IMAGES[0]))  # warm-up
    data = {}
    for name in IMAGES:
        img, raw, d = run_image(sam, name)
        if name == EDIT_IMAGE:
            d["edit"] = components(img, raw[EDIT_CONFIG], name, EDIT_CONFIG)
            print("layers:", len(d["edit"]["layers"]), "texts:", [t["text"] for t in d["edit"]["texts"]])
        data[name] = d
    # a script (not JSON) so the post also works when opened straight from disk
    (OUT / "lego_data.js").write_text("window.LEGO_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    print("wrote", OUT / "lego_data.js", (OUT / "lego_data.js").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
