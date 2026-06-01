#!/bin/sh
# Creates the vendorhub bucket in MinIO (run manually or via init container)
set -e
mc alias set local http://minio:9000 minio miniosecret
mc mb --ignore-existing local/vendorhub
echo "Bucket 'vendorhub' ready."
