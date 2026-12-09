#!/bin/sh
exec /usr/bin/security find-generic-password \
  -a "$CARECLOUD_SFTP_ACCOUNT" -s "$CARECLOUD_SFTP_SERVICE" -w
