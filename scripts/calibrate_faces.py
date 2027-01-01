#!/usr/bin/env python3
"""
Poketing Real-Face Batch Calibration Pipeline (scripts/calibrate_faces.py)

Usage:
    pip install -r scripts/requirements-calibration.txt
    python scripts/calibrate_faces.py --dir ./calibration_faces --apply

Uses MediaPipe Tasks FaceLandmarker with 100% IDENTICAL landmark indices,
pixel aspect-ratio restoration, roll counter-rotation, angle units (degrees),
and browser y-down sign conventions as src/engine/features.ts.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageOps

try:
    import mediapipe as mp
    from mediapipe.tasks import python as mp_python
    from mediapipe.tasks.python import vision as mp_vision
except ImportError as exc:
    print(
        "[calibrate_faces] ERROR: mediapipe is not installed. Run:\n"
        "  pip install -r scripts/requirements-calibration.txt",
        file=sys.stderr,
    )
    raise SystemExit(1) from exc

MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/"
    "face_landmarker/float16/1/face_landmarker.task"
)
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

AXIS_KEYS = [
    "faceAspect",
    "jawTaper",
    "eyeOpenness",
    "canthalTilt",
    "browSlope",
    "mouthRatio",
    "midfaceRatio",
    "eyeSpacing",
]

FEATURE_WEIGHTS = np.array([1.2, 1.1, 1.2, 1.4, 0.9, 0.8, 1.0, 0.8, 1.1, 1.0], dtype=np.float64)
RBF_DENOM = 2.0 * (3.6 ** 2)
RBF_WEIGHT = 0.45
COS_WEIGHT = 0.55


def ensure_model(model_path: Path) -> Path:
    if model_path.exists() and model_path.stat().st_size > 100_000:
        return model_path
    model_path.parent.mkdir(parents=True, exist_ok=True)
    print(f"[calibrate_faces] Downloading face_landmarker.task -> {model_path} ...")
    urllib.request.urlretrieve(MODEL_URL, str(model_path))
    return model_path


def dist2d(a: Tuple[float, float], b: Tuple[float, float]) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def mid2d(a: Tuple[float, float], b: Tuple[float, float]) -> Tuple[float, float]:
    return ((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5)


def safe_div(num: float, den: float, fallback: float = 0.0) -> float:
    return num / den if abs(den) > 1e-6 else fallback


def extract_facial_geometry(
    landmarks,
    image_width: int,
    image_height: int,
    transform_matrix: Optional[np.ndarray] = None,
) -> Tuple[List[float], float, float]:
    """
    100% identical geometry math to src/engine/features.ts.
    """
    w = max(1.0, float(image_width))
    h = max(1.0, float(image_height))

    # Step 1: Restore pixel aspect ratio
    pts: List[Tuple[float, float]] = [(lm.x * w, lm.y * h) for lm in landmarks]

    # Step 2: Roll angle from outer eye corners (33, 263) & counter-rotation
    p33 = pts[33]
    p263 = pts[263]
    eye_center = mid2d(p33, p263)
    left_outer, right_outer = (p33, p263) if p33[0] <= p263[0] else (p263, p33)
    roll_rad = math.atan2(right_outer[1] - left_outer[1], right_outer[0] - left_outer[0])
    roll_deg = math.degrees(roll_rad)

    cos_r = math.cos(-roll_rad)
    sin_r = math.sin(-roll_rad)
    aligned: List[Tuple[float, float]] = []
    for px, py in pts:
        dx = px - eye_center[0]
        dy = py - eye_center[1]
        aligned.append((eye_center[0] + dx * cos_r - dy * sin_r, eye_center[1] + dx * sin_r + dy * cos_r))

    # Yaw estimation (asymmetry + optional 4x4 transformation matrix)
    nose_tip = aligned[1]
    cheek_l = aligned[234]
    cheek_r = aligned[454]
    d_left = abs(nose_tip[0] - cheek_l[0])
    d_right = abs(cheek_r[0] - nose_tip[0])
    asym = safe_div(abs(d_left - d_right), d_left + d_right, 0.0)
    yaw_deg = math.degrees(math.asin(min(1.0, asym)))

    if transform_matrix is not None and transform_matrix.shape == (4, 4):
        # Row-major 4x4 matrix in Python MediaPipe: R(0,2) = m[0,2], R(2,2) = m[2,2]
        matrix_yaw = abs(math.degrees(math.atan2(float(transform_matrix[0, 2]), float(transform_matrix[2, 2]))))
        if math.isfinite(matrix_yaw) and matrix_yaw < 85.0:
            yaw_deg = max(yaw_deg, matrix_yaw)

    # 1. faceAspect
    face_height = dist2d(aligned[10], aligned[152])
    cheek_width = dist2d(aligned[234], aligned[454])
    face_aspect = safe_div(face_height, cheek_width, 1.28)

    # 2. jawTaper
    jaw_width = dist2d(aligned[172], aligned[397])
    jaw_taper = 1.0 - safe_div(jaw_width, cheek_width, 0.78)

    # 3. eyeOpenness
    left_eye_w = dist2d(aligned[33], aligned[133])
    right_eye_w = dist2d(aligned[263], aligned[362])
    ear_l = safe_div(dist2d(aligned[159], aligned[145]), left_eye_w, 0.28)
    ear_r = safe_div(dist2d(aligned[386], aligned[374]), right_eye_w, 0.28)
    eye_openness = (ear_l + ear_r) * 0.5

    # 4. canthalTilt (degrees, browser y-down: y_inner - y_outer > 0 = upturned)
    tilt_l = math.degrees(
        math.atan2(aligned[133][1] - aligned[33][1], max(1e-4, abs(aligned[33][0] - aligned[133][0])))
    )
    tilt_r = math.degrees(
        math.atan2(aligned[362][1] - aligned[263][1], max(1e-4, abs(aligned[263][0] - aligned[362][0])))
    )
    canthal_tilt = (tilt_l + tilt_r) * 0.5

    # 5. browSlope (degrees, inner brow midpoint -> outer arch midpoint)
    left_brow_inner = mid2d(aligned[55], aligned[107])
    left_brow_outer = mid2d(aligned[63], aligned[105])
    right_brow_inner = mid2d(aligned[285], aligned[336])
    right_brow_outer = mid2d(aligned[293], aligned[334])

    brow_l = math.degrees(
        math.atan2(
            left_brow_inner[1] - left_brow_outer[1],
            max(1e-4, abs(left_brow_outer[0] - left_brow_inner[0])),
        )
    )
    brow_r = math.degrees(
        math.atan2(
            right_brow_inner[1] - right_brow_outer[1],
            max(1e-4, abs(right_brow_outer[0] - right_brow_inner[0])),
        )
    )
    brow_slope = (brow_l + brow_r) * 0.5

    # 6. mouthRatio
    mouth_width = dist2d(aligned[61], aligned[291])
    mouth_ratio = safe_div(mouth_width, jaw_width, 0.45)

    # 7. midfaceRatio
    midface_height = dist2d(aligned[168], aligned[2])
    midface_ratio = safe_div(midface_height, face_height, 0.34)

    # 8. eyeSpacing (full palpebral corners 130-243, 359-463, gap 243-463)
    full_left_eye_w = dist2d(aligned[130], aligned[243])
    full_right_eye_w = dist2d(aligned[359], aligned[463])
    inter_canthal = dist2d(aligned[243], aligned[463])
    eye_spacing = safe_div(inter_canthal, (full_left_eye_w + full_right_eye_w) * 0.5, 1.10)

    features8 = [
        face_aspect,
        jaw_taper,
        eye_openness,
        canthal_tilt,
        brow_slope,
        mouth_ratio,
        midface_ratio,
        eye_spacing,
    ]
    face_metrics = {
        "face_w_px": round(cheek_width),
        "face_h_px": round(face_height),
        "face_w_ratio": cheek_width / w,
        "face_h_ratio": face_height / h,
    }
    return features8, round(roll_deg, 1), round(yaw_deg, 1), face_metrics


def compute_trimmed_stats(samples: np.ndarray, trim_fraction: float) -> Dict[str, Dict[str, float]]:
    n = samples.shape[0]
    trim_k = int(math.floor(n * trim_fraction)) if n >= 10 else 0
    stats: Dict[str, Dict[str, float]] = {}

    for idx, key in enumerate(AXIS_KEYS):
        col = np.sort(samples[:, idx])
        trimmed = col[trim_k : n - trim_k] if trim_k > 0 else col
        mu = float(np.mean(trimmed))
        sigma = float(np.std(trimmed, ddof=1)) if len(trimmed) > 1 else 1e-4
        sigma = max(1e-4, sigma)
        stats[key] = {
            "mu": round(mu, 4),
            "sigma": round(sigma, 4),
            "min": round(float(col[0]), 4),
            "p10": round(float(np.percentile(col, 10)), 4),
            "p50": round(float(np.percentile(col, 50)), 4),
            "p90": round(float(np.percentile(col, 90)), 4),
            "max": round(float(col[-1]), 4),
        }
    return stats


def simulate_roster_distribution(
    samples: np.ndarray,
    stats: Dict[str, Dict[str, float]],
    roster_path: Path,
) -> None:
    if not roster_path.exists():
        return
    roster = json.loads(roster_path.read_text(encoding="utf-8"))
    mu_arr = np.array([stats[k]["mu"] for k in AXIS_KEYS], dtype=np.float64)
    sig_arr = np.array([stats[k]["sigma"] for k in AXIS_KEYS], dtype=np.float64)

    z8 = np.clip((samples - mu_arr) / sig_arr, -2.5, 2.5)
    z10 = np.hstack([z8, np.zeros((z8.shape[0], 2), dtype=np.float64)])

    print("\n=== 실측 샘플 기반 15체격 버킷 포켓몬 분산 시뮬레이션 (vibe=0,0) ===")
    for bk, ids in roster["buckets"].items():
        protos = np.array([roster["species"][str(pid)]["prototype"] for pid in ids], dtype=np.float64)
        biases = np.array([roster["bias"][bk][str(pid)] for pid in ids], dtype=np.float64)
        p_norms = np.sqrt(np.sum(FEATURE_WEIGHTS * (protos ** 2), axis=1))

        winners = Counter()
        for row in z10:
            z_norm = math.sqrt(float(np.sum(FEATURE_WEIGHTS * (row ** 2))))
            d_sq = np.sum(FEATURE_WEIGHTS * ((row - protos) ** 2), axis=1)
            eff_sq = np.maximum(0.0, d_sq + biases)
            rbf = np.exp(-eff_sq / RBF_DENOM)
            if z_norm > 1e-8:
                dots = np.sum(FEATURE_WEIGHTS * (row * protos), axis=1)
                cos = (np.clip(dots / np.maximum(1e-8, z_norm * p_norms), -1.0, 1.0) + 1.0) * 0.5
            else:
                cos = np.full(len(ids), 0.5, dtype=np.float64)
            raw = RBF_WEIGHT * rbf + COS_WEIGHT * cos
            best_idx = int(np.argmax(raw))
            best_id = ids[best_idx]
            winners[roster["species"][str(best_id)]["koName"]] += 1

        top3 = ", ".join(f"{name}({cnt})" for name, cnt in winners.most_common(3))
        print(f"  - {bk}: 고유 출현 {len(winners)}종 / {len(samples)}장 | 상위3: {top3}")


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(
        description="Batch-calibrate Poketing 8D facial mu/sigma from local front-facing photos."
    )
    parser.add_argument("--dir", required=True, help="Directory containing calibration face images")
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Write computed mu/sigma directly to src/engine/calibration.generated.json",
    )
    parser.add_argument("--trim", type=float, default=0.05, help="Upper/lower trim fraction (default: 0.05)")
    parser.add_argument(
        "--max-yaw",
        "--max-angle",
        dest="max_yaw",
        type=float,
        default=22.0,
        help="Max allowed side-profile |Yaw| degrees (Roll is auto-corrected, default: 22)",
    )
    parser.add_argument(
        "--output",
        default=str(repo_root / "src" / "engine" / "calibration.generated.json"),
        help="Target calibration JSON path",
    )
    parser.add_argument(
        "--model-cache",
        default=str(repo_root / ".cache" / "face_landmarker.task"),
        help="Local cache path for face_landmarker.task",
    )
    args = parser.parse_args()

    img_dir = Path(args.dir).expanduser().resolve()
    if not img_dir.is_dir():
        print(f"[calibrate_faces] ERROR: Directory not found: {img_dir}", file=sys.stderr)
        return 1

    image_files = sorted(
        p for p in img_dir.rglob("*") if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
    )
    if not image_files:
        print(f"[calibrate_faces] ERROR: No supported images found under {img_dir}", file=sys.stderr)
        return 1

    model_path = ensure_model(Path(args.model_cache))
    options = mp_vision.FaceLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(model_path)),
        running_mode=mp_vision.RunningMode.IMAGE,
        num_faces=3,
        output_face_blendshapes=False,
        output_facial_transformation_matrixes=True,
    )

    valid_samples: List[List[float]] = []
    rejected = Counter()

    print(f"[calibrate_faces] Scanning {len(image_files)} image(s) in {img_dir} ...")
    with mp_vision.FaceLandmarker.create_from_options(options) as landmarker:
        for img_path in image_files:
            try:
                with Image.open(img_path) as raw_img:
                    oriented = ImageOps.exif_transpose(raw_img).convert("RGB")
                    # Bound max dimension to 1024px just like src/engine/landmarks.ts
                    oriented.thumbnail((1024, 1024))
                    rgb = np.asarray(oriented)
                    height, width = rgb.shape[:2]
            except Exception:
                rejected["image_load_error"] += 1
                continue

            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
            detection = landmarker.detect(mp_image)
            face_count = len(detection.face_landmarks)

            if face_count == 0:
                rejected["no_face"] += 1
                continue
            if face_count >= 2:
                rejected["multiple_faces"] += 1
                continue

            matrix = (
                np.asarray(detection.facial_transformation_matrixes[0], dtype=np.float64)
                if detection.facial_transformation_matrixes
                else None
            )
            features8, _roll_deg, yaw_deg, face_metrics = extract_facial_geometry(
                detection.face_landmarks[0], width, height, matrix
            )

            if (
                face_metrics["face_w_px"] < 72
                or face_metrics["face_h_px"] < 85
                or (face_metrics["face_w_ratio"] < 0.12 and face_metrics["face_h_ratio"] < 0.10)
            ):
                rejected["face_too_small"] += 1
                continue

            if abs(yaw_deg) > args.max_yaw:
                rejected["yaw_exceeded"] += 1
                continue

            valid_samples.append(features8)

    print(
        f"\n[calibrate_faces] Quality gate complete: "
        f"valid={len(valid_samples)} / total={len(image_files)} | rejected={dict(rejected)}"
    )
    if len(valid_samples) < 3:
        print(
            "[calibrate_faces] ERROR: Need at least 3 valid front-facing photos to compute calibration.",
            file=sys.stderr,
        )
        return 1

    arr = np.asarray(valid_samples, dtype=np.float64)
    stats = compute_trimmed_stats(arr, args.trim)

    print(f"\n=== 8축 절사({args.trim * 100:.0f}%) 캘리브레이션 리포트 (N={len(valid_samples)}) ===")
    print(f"{'Axis':<14} {'mu':>9} {'sigma':>9} {'min':>9} {'p10':>9} {'p50':>9} {'p90':>9} {'max':>9}")
    print("-" * 82)
    for key in AXIS_KEYS:
        s = stats[key]
        print(
            f"{key:<14} {s['mu']:>9.4f} {s['sigma']:>9.4f} "
            f"{s['min']:>9.4f} {s['p10']:>9.4f} {s['p50']:>9.4f} {s['p90']:>9.4f} {s['max']:>9.4f}"
        )

    payload = {
        "version": 2,
        "source": f"python-cli-trimmed-{int(args.trim * 100)}pct",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sampleCount": len(valid_samples),
        "trimFraction": args.trim,
        "axes": {k: {"mu": stats[k]["mu"], "sigma": stats[k]["sigma"]} for k in AXIS_KEYS},
    }

    if args.apply:
        out_path = Path(args.output)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        print(f"\n[calibrate_faces] Applied calibration to {out_path}")
        simulate_roster_distribution(arr, stats, repo_root / "src" / "data" / "roster.generated.json")
        print(
            "\n[Next Step] Run `npm run build:roster && npm run build` to verify the roster "
            "and rebuild the web app with the updated calibration."
        )
    else:
        print("\n[Dry Run] Re-run with `--apply` to overwrite src/engine/calibration.generated.json.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
