# TempoSlide: frontend + conversor PPTX→PDF (LibreOffice). Vercel Container runtime o cualquier host Docker.
# Dos etapas: vite y las dependencias de desarrollo se quedan en la de build y no ocupan espacio en la imagen final.
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY src/ src/
COPY public/ public/
RUN npm run build

FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      libreoffice-impress fonts-liberation fonts-dejavu-core fonts-crosextra-carlito fonts-crosextra-caladea fonts-noto-core \
    && rm -rf /var/lib/apt/lists/*
COPY fonts/ /usr/share/fonts/truetype/temposlide/
RUN fc-cache -f
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server.js ./
COPY src/templates/slides.json src/templates/slides.json
COPY --from=build /app/dist dist/
ENV PORT=80 HOME=/tmp NODE_ENV=production
EXPOSE 80
CMD ["node", "server.js"]
