# Použití Node.js image
FROM node:22-alpine

# Nastavení pracovního adresáře
WORKDIR /app

# Kopírování package.json a package-lock.json
COPY package*.json ./

# Instalace závislostí
RUN npm ci

# Kopírování kódu
COPY . .

# Prisma setup
RUN npx prisma generate

# Build aplikace
RUN npm run build

# Exponování portu
EXPOSE 3000

# Spuštění aplikace
CMD ["npm", "start"]
