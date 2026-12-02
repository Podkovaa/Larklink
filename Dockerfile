FROM node:24.15.0-bookworm-slim AS package

WORKDIR /src
COPY package.json ./
COPY plugins/ ./plugins/
COPY products/ ./products/
RUN npm pack --ignore-scripts --pack-destination /tmp \
    && mkdir /app \
    && tar -xzf /tmp/larklink-plugin-*.tgz -C /app --strip-components=1

FROM node:24.15.0-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3-reportlab fonts-dejavu-core libarchive-tools \
    && rm -rf /var/lib/apt/lists/* \
    && ln -s /usr/bin/bsdtar /usr/local/bin/tar \
    && install -d -m 0700 -o node -g node /data \
    && install -m 0600 -o node -g node /dev/null /data/.larklink-volume

WORKDIR /app
COPY --from=package /app/ ./
COPY docker/build-manifest.mjs /tmp/build-manifest.mjs
ARG LARKLINK_REVISION
LABEL org.opencontainers.image.source="https://github.com/Podkovaa/Larklink" \
      org.opencontainers.image.revision="$LARKLINK_REVISION"
RUN printf '%s\n' '#!/bin/sh' 'exec node /app/plugins/larklink/cli.js "$@"' > /usr/local/bin/larklink \
    && chmod 0755 /usr/local/bin/larklink \
    && tar --format zip -cf /opt/larklink-source.zip package.json plugins products \
    && node /tmp/build-manifest.mjs "$LARKLINK_REVISION" \
    && rm /tmp/build-manifest.mjs

USER node
EXPOSE 4311 4322
ENTRYPOINT ["larklink"]
CMD ["--help"]
