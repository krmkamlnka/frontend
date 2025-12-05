
FROM node:24-slim AS builder-stage

ARG VITE_USER_SERVICE_API_URL
ARG VITE_WARE_HOUSE_SERVICE_API_URL
ARG VITE_CORE_SERVICE_API_URL

ENV VITE_USER_SERVICE_API_URL=${VITE_USER_SERVICE_API_URL}
ENV VITE_WARE_HOUSE_SERVICE_API_URL=${VITE_WARE_HOUSE_SERVICE_API_URL}
ENV VITE_CORE_SERVICE_API_URL=${VITE_CORE_SERVICE_API_URL}

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

FROM nginx:stable AS production-stage

COPY --from=builder-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]