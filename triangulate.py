#!/usr/bin/env python3
"""
Low-Poly Triangulation Script
Converts a photo into a triangulated image with adaptive detail.

Outputs PNG by default for pixel-perfect crisp edges (use -o file.svg for vector).
Uniform backgrounds get minimal triangles; detail budget goes to subjects.

Usage:
    python triangulate.py input.jpg
    python triangulate.py input.jpg -o output.png -n 500 --max-triangles 2000
    python triangulate.py input.jpg -o output.svg   # vector output
    python triangulate.py input.jpg --variance-threshold 15

Dependencies:
    pip install numpy scipy opencv-python
"""

import argparse
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy.spatial import Delaunay


def deduplicate_points(points: np.ndarray, min_dist: float = 1.5) -> np.ndarray:
    """
    Remove near-duplicate points that are closer than min_dist pixels.
    Duplicate points cause Delaunay to produce degenerate overlapping slivers.
    """
    if len(points) < 2:
        return points
    # Round to grid then unique — fast O(n) dedup
    grid = np.round(points / min_dist) * min_dist
    _, unique_idx = np.unique(grid, axis=0, return_index=True)
    return points[np.sort(unique_idx)]


def build_interest_map(image_rgb: np.ndarray, image_gray: np.ndarray) -> np.ndarray:
    """
    Build a per-pixel interest map in [0, 1]. High values = edges, texture,
    color variation. Low values = uniform regions (solid backgrounds).
    Used to weight point placement so triangles concentrate on subjects.
    """
    h, w = image_gray.shape[:2]

    # Gradient magnitude via Sobel — catches edges and texture
    sobel_x = cv2.Sobel(image_gray, cv2.CV_64F, 1, 0, ksize=3)
    sobel_y = cv2.Sobel(image_gray, cv2.CV_64F, 0, 1, ksize=3)
    gradient = np.sqrt(sobel_x**2 + sobel_y**2)

    # Local color standard deviation in a neighborhood — catches subtle variation
    blur_size = max(h, w) // 50
    blur_size = blur_size if blur_size % 2 == 1 else blur_size + 1
    blur_size = max(blur_size, 3)
    local_mean = cv2.blur(image_gray.astype(np.float64), (blur_size, blur_size))
    local_sq_mean = cv2.blur(
        image_gray.astype(np.float64) ** 2, (blur_size, blur_size)
    )
    local_std = np.sqrt(np.maximum(local_sq_mean - local_mean**2, 0))

    # Per-channel color variation for RGB
    channel_std = np.zeros((h, w), dtype=np.float64)
    for c in range(3):
        ch = image_rgb[:, :, c].astype(np.float64)
        ch_mean = cv2.blur(ch, (blur_size, blur_size))
        ch_sq_mean = cv2.blur(ch**2, (blur_size, blur_size))
        channel_std += np.sqrt(np.maximum(ch_sq_mean - ch_mean**2, 0))
    channel_std /= 3.0

    # Combine signals
    combined = gradient + local_std * 2.0 + channel_std * 2.0

    # Smooth so nearby pixels share interest
    smooth_size = blur_size * 2
    smooth_size = smooth_size if smooth_size % 2 == 1 else smooth_size + 1
    combined = cv2.GaussianBlur(combined, (smooth_size, smooth_size), 0)

    # Normalize to [0, 1]
    cmax = combined.max()
    if cmax > 0:
        combined /= cmax

    # Apply a floor so even boring regions get some tiny probability
    # (otherwise Delaunay has no points there and creates degenerate triangles)
    combined = np.clip(combined, 0.02, 1.0)

    return combined


def sample_points_weighted(
    interest_map: np.ndarray, num_points: int
) -> np.ndarray:
    """
    Sample (x, y) points weighted by the interest map. High-interest
    pixels are much more likely to receive points.
    """
    h, w = interest_map.shape
    # Flatten to 1D probability distribution
    probs = interest_map.ravel().astype(np.float64)
    probs /= probs.sum()

    indices = np.random.choice(h * w, size=num_points, replace=False, p=probs)
    rows = indices // w
    cols = indices % w
    # Add sub-pixel jitter to avoid grid artifacts
    jitter_x = np.random.uniform(-0.5, 0.5, num_points)
    jitter_y = np.random.uniform(-0.5, 0.5, num_points)
    x = np.clip(cols.astype(float) + jitter_x, 0, w - 1)
    y = np.clip(rows.astype(float) + jitter_y, 0, h - 1)
    return np.column_stack([x, y])


def detect_edge_points(image_gray: np.ndarray, num_edge_points: int) -> np.ndarray:
    """
    Detect edges via Canny, extract ordered contour points, and sample
    at regular intervals for dense continuous coverage along boundaries.
    """
    h, w = image_gray.shape[:2]

    combined_edges = np.zeros((h, w), dtype=np.uint8)
    for blur_size, lo, hi in [(3, 30, 100), (5, 50, 150), (7, 80, 200)]:
        blurred = cv2.GaussianBlur(image_gray, (blur_size, blur_size), 0)
        edges = cv2.Canny(blurred, lo, hi)
        combined_edges = cv2.bitwise_or(combined_edges, edges)

    kernel = np.ones((2, 2), np.uint8)
    combined_edges = cv2.dilate(combined_edges, kernel, iterations=1)

    contours, _ = cv2.findContours(
        combined_edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE
    )

    if not contours:
        return np.empty((0, 2))

    total_length = sum(cv2.arcLength(c, closed=False) for c in contours)
    if total_length == 0:
        return np.empty((0, 2))

    points = []
    for contour in contours:
        contour_len = cv2.arcLength(contour, closed=False)
        n_pts = max(int(num_edge_points * contour_len / total_length), 1)
        n_available = len(contour)
        if n_available <= n_pts:
            indices = np.arange(n_available)
        else:
            indices = np.linspace(0, n_available - 1, n_pts, dtype=int)
        for idx in indices:
            px, py = contour[idx][0]
            points.append([float(px), float(py)])

    if not points:
        return np.empty((0, 2))

    result = np.array(points)
    if len(result) > num_edge_points:
        indices = np.random.choice(len(result), num_edge_points, replace=False)
        result = result[indices]

    return result


def generate_points(
    width: int,
    height: int,
    image_gray: np.ndarray,
    image_rgb: np.ndarray,
    num_triangles: int,
) -> np.ndarray:
    """
    Generate seed points: ~85% along detected contours, ~15% weighted by
    interest map (NOT uniform random), plus border points.
    """
    interest_map = build_interest_map(image_rgb, image_gray)
    num_points = max(num_triangles // 2, 50)

    num_edge = int(num_points * 0.85)
    num_weighted = num_points - num_edge

    edge_points = detect_edge_points(image_gray, num_edge)
    weighted_points = sample_points_weighted(interest_map, num_weighted)

    # Corners
    corners = np.array(
        [[0, 0], [width, 0], [0, height], [width, height]], dtype=float
    )
    # Border points
    num_border = max(int(np.sqrt(num_points)) * 2, 20)
    top = np.column_stack([np.linspace(0, width, num_border), np.zeros(num_border)])
    bottom = np.column_stack(
        [np.linspace(0, width, num_border), np.full(num_border, height)]
    )
    left = np.column_stack([np.zeros(num_border), np.linspace(0, height, num_border)])
    right = np.column_stack(
        [np.full(num_border, width), np.linspace(0, height, num_border)]
    )

    all_points = np.vstack(
        [edge_points, weighted_points, corners, top, bottom, left, right]
    )
    return deduplicate_points(all_points)


def triangle_color_variance(image: np.ndarray, vertices: np.ndarray) -> float:
    """Compute the color standard deviation within a triangle."""
    h, w = image.shape[:2]
    pts = vertices.astype(np.int32).reshape((-1, 1, 2))
    mask = np.zeros((h, w), dtype=np.uint8)
    cv2.fillPoly(mask, [pts], 255)

    pixel_count = cv2.countNonZero(mask)
    if pixel_count < 3:
        return 0.0

    mean, stddev = cv2.meanStdDev(image, mask=mask)
    return float(np.mean(stddev))


def sample_triangle_color(
    image: np.ndarray, vertices: np.ndarray
) -> tuple[int, int, int]:
    """
    Sample the dominant color inside the triangle using the median.
    Median picks the majority side's color cleanly when straddling a boundary.
    """
    h, w = image.shape[:2]
    pts = vertices.astype(np.int32).reshape((-1, 1, 2))
    mask = np.zeros((h, w), dtype=np.uint8)
    cv2.fillPoly(mask, [pts], 255)

    pixels = image[mask == 255]
    if len(pixels) == 0:
        cx = int(np.clip(np.mean(vertices[:, 0]), 0, w - 1))
        cy = int(np.clip(np.mean(vertices[:, 1]), 0, h - 1))
        pixel = image[cy, cx]
        return int(pixel[0]), int(pixel[1]), int(pixel[2])

    median = np.median(pixels, axis=0)
    return int(median[0]), int(median[1]), int(median[2])


def adaptive_subdivide(
    points: np.ndarray,
    image_rgb: np.ndarray,
    min_triangles: int,
    max_triangles: int,
    variance_threshold: float,
    max_subdivisions: int,
) -> tuple[np.ndarray, Delaunay]:
    """
    Iteratively subdivide high-variance triangles by adding centroids and
    edge midpoints. Uniform-color triangles are never touched, so background
    areas stay as large minimal triangles.
    """
    h, w = image_rgb.shape[:2]
    tri = Delaunay(points)

    for iteration in range(max_subdivisions):
        current_count = len(tri.simplices)
        if current_count >= max_triangles:
            print(f"  Hit upper limit of {max_triangles} triangles")
            break

        new_points = []
        seen = set()
        for simplex in tri.simplices:
            verts = points[simplex]
            var = triangle_color_variance(image_rgb, verts)
            if var > variance_threshold:
                # Add centroid
                centroid = np.mean(verts, axis=0)
                centroid[0] = np.clip(centroid[0], 0, w)
                centroid[1] = np.clip(centroid[1], 0, h)
                key = (round(centroid[0], 1), round(centroid[1], 1))
                if key not in seen:
                    seen.add(key)
                    new_points.append(centroid)

                # Add midpoints of the two longest edges
                edges = [
                    (verts[0], verts[1]),
                    (verts[1], verts[2]),
                    (verts[0], verts[2]),
                ]
                edge_lengths = [np.linalg.norm(b - a) for a, b in edges]
                sorted_edges = sorted(
                    zip(edge_lengths, edges), key=lambda x: x[0], reverse=True
                )
                for _, (a, b) in sorted_edges[:2]:
                    mid = (a + b) / 2
                    mid[0] = np.clip(mid[0], 0, w)
                    mid[1] = np.clip(mid[1], 0, h)
                    key = (round(mid[0], 1), round(mid[1], 1))
                    if key not in seen:
                        seen.add(key)
                        new_points.append(mid)

        if not new_points:
            print(f"  Subdivision converged at iteration {iteration + 1}")
            break

        headroom = max(max_triangles - current_count, 0)
        budget = max(headroom // 2, 1)
        if len(new_points) > budget:
            new_points = new_points[:budget]

        print(
            f"  Iteration {iteration + 1}: adding {len(new_points)} "
            f"points from high-variance triangles (total: {current_count})"
        )
        points = deduplicate_points(np.vstack([points, np.array(new_points)]))
        tri = Delaunay(points)

    # Pad to minimum — but only in interesting areas, not the background
    actual = len(tri.simplices)
    if actual < min_triangles:
        image_gray = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2GRAY)
        interest = build_interest_map(image_rgb, image_gray)
        pad_round = 0
        while actual < min_triangles and pad_round < 10:
            deficit = min_triangles - actual
            extra = max(deficit // 2, 20)
            extra_pts = sample_points_weighted(interest, min(extra, h * w // 4))
            points = np.vstack([points, extra_pts])
            tri = Delaunay(points)
            actual = len(tri.simplices)
            pad_round += 1

    return points, tri


def render_png(
    points: np.ndarray,
    tri: Delaunay,
    image_rgb: np.ndarray,
    out_w: int,
    out_h: int,
    scale_x: float,
    scale_y: float,
) -> np.ndarray:
    """
    Rasterize triangles to a pixel buffer with cv2.fillPoly.
    Scanline fill = pixel-perfect hard edges, zero gaps, zero overlap.
    """
    canvas = np.ones((out_h, out_w, 3), dtype=np.uint8) * 255

    for simplex in tri.simplices:
        verts = points[simplex]
        r, g, b = sample_triangle_color(image_rgb, verts)

        scaled = verts.copy()
        scaled[:, 0] *= scale_x
        scaled[:, 1] *= scale_y
        pts = scaled.astype(np.int32).reshape((-1, 1, 2))

        # BGR for OpenCV
        cv2.fillPoly(canvas, [pts], (b, g, r), lineType=cv2.LINE_4)

    return canvas


def render_svg(
    points: np.ndarray,
    tri: Delaunay,
    image_rgb: np.ndarray,
    svg_w: int,
    svg_h: int,
    scale_x: float,
    scale_y: float,
) -> str:
    """Render triangles to SVG string."""
    svg_lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'width="{svg_w}" height="{svg_h}" '
        f'viewBox="0 0 {svg_w} {svg_h}">',
        f'  <defs>',
        f'    <clipPath id="bounds">',
        f'      <rect x="0" y="0" width="{svg_w}" height="{svg_h}"/>',
        f'    </clipPath>',
        f'  </defs>',
        f'  <g clip-path="url(#bounds)" shape-rendering="crispEdges">',
    ]

    for simplex in tri.simplices:
        verts = points[simplex]
        r, g, b = sample_triangle_color(image_rgb, verts)

        scaled = verts.copy()
        scaled[:, 0] *= scale_x
        scaled[:, 1] *= scale_y

        color = f"rgb({r},{g},{b})"
        pts_str = " ".join(f"{scaled[i, 0]:.1f},{scaled[i, 1]:.1f}" for i in range(3))
        svg_lines.append(
            f'    <polygon points="{pts_str}" '
            f'fill="{color}" stroke="{color}" stroke-width="0.5"/>'
        )

    svg_lines.append("  </g>")
    svg_lines.append("</svg>")
    return "\n".join(svg_lines)


def triangulate_image(
    input_path: str,
    output_path: str,
    num_triangles: int = 500,
    max_triangles: int = 2000,
    output_width: int | None = None,
    output_height: int | None = None,
    seed: int | None = None,
    variance_threshold: float = 15.0,
    max_subdivisions: int = 12,
) -> int:
    """Main triangulation pipeline. Returns actual triangle count."""
    if seed is not None:
        np.random.seed(seed)

    img = cv2.imread(input_path)
    if img is None:
        print(f"Error: Could not load image '{input_path}'", file=sys.stderr)
        sys.exit(1)

    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    h, w = img_rgb.shape[:2]

    out_w = output_width or w
    out_h = output_height or h
    scale_x = out_w / w
    scale_y = out_h / h

    out_ext = Path(output_path).suffix.lower()
    fmt = "svg" if out_ext == ".svg" else "png"

    print(f"Image: {w}x{h} -> Output: {out_w}x{out_h} ({fmt})")
    print(f"Target triangles: {num_triangles} - {max_triangles}")
    print(f"Variance threshold: {variance_threshold}")

    # Initial points — weighted by interest, not uniform
    points = generate_points(w, h, img_gray, img_rgb, num_triangles)
    print(f"Initial points: {len(points)}")

    # Adaptive subdivision — only splits non-uniform triangles
    points, tri = adaptive_subdivide(
        points, img_rgb, num_triangles, max_triangles, variance_threshold,
        max_subdivisions,
    )
    actual_count = len(tri.simplices)
    print(f"Final: {actual_count} triangles from {len(points)} points")

    out = Path(output_path)

    if fmt == "svg":
        svg_str = render_svg(points, tri, img_rgb, out_w, out_h, scale_x, scale_y)
        out.write_text(svg_str, encoding="utf-8")
    else:
        canvas = render_png(points, tri, img_rgb, out_w, out_h, scale_x, scale_y)
        cv2.imwrite(str(out), canvas)

    print(f"Saved: {out.resolve()}")
    return actual_count


def main():
    parser = argparse.ArgumentParser(
        description="Convert a photo into a low-poly triangulated SVG."
    )
    parser.add_argument("input", help="Input image file (jpg, png, etc.)")
    parser.add_argument(
        "-o", "--output",
        help="Output path — .png for crisp raster (default), .svg for vector "
             "(default: <input>_triangulated.png)",
    )
    parser.add_argument(
        "-n",
        "--num-triangles",
        type=int,
        default=500,
        help="Minimum number of triangles (default: 500)",
    )
    parser.add_argument(
        "--max-triangles",
        type=int,
        default=2000,
        help="Upper limit on triangle count (default: 2000)",
    )
    parser.add_argument(
        "--variance-threshold",
        type=float,
        default=15.0,
        help="Max color std-dev per triangle before splitting (lower = more detail, default: 15)",
    )
    parser.add_argument(
        "--max-subdivisions",
        type=int,
        default=12,
        help="Max adaptive subdivision rounds (default: 12)",
    )
    parser.add_argument("--width", type=int, help="Output SVG width in px")
    parser.add_argument("--height", type=int, help="Output SVG height in px")
    parser.add_argument("--seed", type=int, help="Random seed for reproducibility")

    args = parser.parse_args()

    if not Path(args.input).exists():
        print(f"Error: File '{args.input}' not found.", file=sys.stderr)
        sys.exit(1)

    output = args.output
    if not output:
        stem = Path(args.input).stem
        output = f"{stem}_triangulated.png"

    triangulate_image(
        input_path=args.input,
        output_path=output,
        num_triangles=args.num_triangles,
        max_triangles=args.max_triangles,
        output_width=args.width,
        output_height=args.height,
        seed=args.seed,
        variance_threshold=args.variance_threshold,
        max_subdivisions=args.max_subdivisions,
    )


if __name__ == "__main__":
    main()
