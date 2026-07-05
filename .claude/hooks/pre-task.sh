#!/bin/bash
TAG="auto-pre-task-$(date +%Y%m%d-%H%M%S)"
git tag "$TAG" 2>/dev/null
echo "Safety tag: $TAG"
