from __future__ import annotations

import os
from pathlib import Path

try:
    import fitz
except Exception:  # pragma: no cover
    fitz = None


def _score_image_candidate(candidate: dict) -> tuple:
    return (
        candidate["area"],
        -abs(candidate["ratio"] - 0.67),
        -candidate["page"],
    )


def render_page_as_image(document, page_number: int, output_path: Path) -> str:
    page = document[page_number]
    pixmap = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
    pixmap.save(str(output_path))
    return str(output_path)


def extract_cover(pdf_path, output_dir, max_pages: int = 20):
    if fitz is None:
        return None

    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    document = fitz.open(str(pdf_path))
    try:
        candidates = []
        page_count = len(document)
        pages_to_check = min(max_pages, page_count)

        for page_number in range(pages_to_check):
            page = document[page_number]
            text_length = len((page.get_text("text") or "").strip())
            images = page.get_images(full=True)

            for image in images:
                xref = image[0]
                image_data = document.extract_image(xref)
                width = int(image_data.get("width", 0))
                height = int(image_data.get("height", 0))

                if width < 250 or height < 250:
                    continue

                area = width * height
                ratio = width / max(height, 1)
                candidates.append(
                    {
                        "page": page_number,
                        "xref": xref,
                        "width": width,
                        "height": height,
                        "ratio": ratio,
                        "area": area,
                        "text_length": text_length,
                        "data": image_data,
                    }
                )

        if candidates:
            candidates.sort(key=_score_image_candidate, reverse=True)
            best = candidates[0]
            extension = best["data"].get("ext", "png")
            output_path = output_dir / f"cover.{extension}"
            with open(output_path, "wb") as file:
                file.write(best["data"]["image"])
            return {"path": str(output_path), "page": best["page"] + 1}

        fallback_page = 0
        best_text_length = None
        for page_number in range(pages_to_check):
            page = document[page_number]
            text_length = len((page.get_text("text") or "").strip())
            if best_text_length is None or text_length < best_text_length:
                best_text_length = text_length
                fallback_page = page_number

        output_path = output_dir / "cover.png"
        render_page_as_image(document, fallback_page, output_path)
        return {"path": str(output_path), "page": fallback_page + 1}
    finally:
        document.close()

