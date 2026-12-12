FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY . .
RUN node -e "const fs=require('fs'),p=require('path'),z=require('zlib');function w(d){if(!fs.existsSync(d))return;for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory()){w(f);continue;}if(e.name.endsWith('.br')||e.name.endsWith('.gz'))continue;if(!['.js','.css','.svg','.json','.html'].includes(p.extname(e.name).toLowerCase()))continue;const r=fs.readFileSync(f),q=r.length>1000000?6:11;fs.writeFileSync(f+'.br',z.brotliCompressSync(r,{params:{[z.constants.BROTLI_PARAM_QUALITY]:q}}));fs.writeFileSync(f+'.gz',z.gzipSync(r,{level:r.length>1000000?6:9}));}}w('/app/public');"
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
CMD ["node", "server/index.js"]
