# /smoke

Run the project smoke tests and report results.

## Instructions
```bash
if [ -f scripts/smoke.sh ]; then
  bash scripts/smoke.sh
else
  echo "No smoke test found at scripts/smoke.sh"
  echo "Copy and customise claude-scripts/smoke-template.sh to create one."
fi
```

Report the full output — pass or fail — and flag any endpoint that returned an unexpected response.
