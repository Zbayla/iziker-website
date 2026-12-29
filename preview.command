#!/bin/bash
# Double-click to see the website on this computer. Close the window to stop it.
# (Opening site/index.html directly shows an unstyled page: it needs a web server.)
cd "$(dirname "$0")" || exit 1
(sleep 1; open "http://localhost:8010/") &
exec python3 -m http.server -d site 8010 --bind 127.0.0.1
