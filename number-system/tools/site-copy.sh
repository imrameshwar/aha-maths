#!/bin/bash
# Copies the saved site (last commit, only what a visitor loads) to number-system/shots/site, ready to publish.
cd "$(git rev-parse --show-toplevel)"; rm -rf number-system/shots/site; mkdir -p number-system/shots/site
git archive HEAD:number-system index.html css js lib fonts | tar -x -C number-system/shots/site; cd number-system/shots/site; rm -f js/pages/kit.js js/pages/sample.js js/pages/models.js js/pages/stand-in.js; find . -type f | sed 's#^\./##' | sort
