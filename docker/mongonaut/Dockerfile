FROM ghcr.io/withzu/mongonaut:1.0.0

COPY --chmod=0555 entrypoint.sh /app/mongonaut-entrypoint.sh

ENTRYPOINT ["dumb-init", "--", "/app/mongonaut-entrypoint.sh"]
CMD ["node", "server.js"]
