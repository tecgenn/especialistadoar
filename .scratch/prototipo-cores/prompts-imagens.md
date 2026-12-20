# Prompts para as imagens do hero e do rodapé (variante B — Brisa Azul)

Gerar em outra sessão. Substituir depois:

- `apps/site/src/assets/hero/hero-desktop.webp` (e `.avif`) — **2448×1024** (≈21:9, recorte para 2,39:1)
- `apps/site/src/assets/hero/hero-mobile.webp` (e `.avif`) — **460×820** (9:16)
- `apps/site/src/assets/footer/footer.webp` (e `.avif`) — **1914×822** (≈21:9, recorte para 2,33:1)

Os overlays em CSS (gradiente à esquerda no hero, vertical no celular, véu `#082F49` 80–86% no rodapé) continuam valendo sobre as imagens novas. Manter a matiz em 200–204° e evitar verde-azulado/turquesa: a família é o azul profundo `#082F49` com um sopro de `#38BDF8`.

## 1. Hero desktop

> Photorealistic wide interior photograph of a modern minimalist room at night, deep navy-blue color palette built on #082F49 and #0F3D5C, cool and calm. A white wall-mounted split air conditioner is clearly visible in the upper center-left of the frame (around 35–50% from the left), not hidden in the far right third; soft pale-blue #38BDF8 airflow streams from it toward the center and right, subtle and wispy. The left third of the image is very dark, low-detail navy wall with low luminance, kept calm for large white headline text. The right third is darker and quieter too, since a white console card covers part of it. No people, no furniture clutter, no windows, no bright LED strips, no text, no logos, no watermarks. Cinematic soft lighting, high detail, clean composition, landscape 21:9, cropped to 2.39:1.

## 2. Hero mobile

> Photorealistic vertical interior photograph of a modern minimalist room at night, same deep navy-blue world as the desktop hero: colors built on #082F49 and #0F3D5C, cool and calm. A white wall-mounted split air conditioner is mounted high on the right wall near the top of the frame and clearly visible; a soft pale-blue #38BDF8 airflow sweeps from it toward the left and downward across the upper half. The left side and the lower two-thirds stay very dark and low-detail navy for white text, with low luminance. No people, no furniture clutter, no bright LED strips, no windows, no text, no logos, no watermarks. Cinematic soft lighting, vertical 9:16 (460×820).

## 3. Rodapé

> Abstract wide atmospheric texture of slow, quiet air currents, deep navy #082F49 overall with very subtle darker and slightly lighter blue #0F3D5C layers and barely visible pale-blue #38BDF8 wisps; soft, organic, blurred, minimal, low contrast and very dark (mean luminance close to #082F49). No bright spots, no clouds, no teal or turquoise, no stars or particles, no noise grain, no lens flare, no text, no logos, no watermarks. It will sit under an 80–86% #082F49 overlay, so keep the highlights gentle. Landscape 21:9, cropped to 2.33:1 (1914×822).
