# Release verification · 28 December 2026

The complete private workstation passed 34 backend tests and a production frontend build. Three spatial-statistics tests also passed in a separate local source package. A clean offline npm installation, TypeScript build and static build succeeded. Lint retained a React effect warning in the local research portal.

Chrome checked the release dashboard, static demo and offline presentation at 390 and 1,440 pixels. All six checks passed with no API calls or uncaught page errors. The final public-only build separately passed four more Chrome checks across its static and offline versions at the same widths. Checks included confusion matrices, both example selectors, row percentages, English/Hindi switching and presentation navigation.

Earlier same-workstation verification used strict checkpoint loading and matched 128/128 sampled original predictions. The full evaluation cohorts were not rerun for packaging. The prior CUDA runs verified both targets with SHAP 0.51.0, finite non-flat signed maps and 450.07 MiB peak PyTorch allocation per isolated worker. Both original-model seven-method reports were checked against their case, checkpoint, scores and map ranges. English, Hindi and Hinglish answers were compared to measured locations. Some early grid runs lost their automated Chrome session. Both original target reports were subsequently verified. Flat Swin maps remain explicitly marked.

This public release retains only aggregate metrics and approved numerical summaries. The public demo cannot accept files, perform inference or issue clinical reports. Credentials, private data, reports, model binaries and workstation accounts were excluded. Both static examples were cross-checked against the original-model export records for all seven methods. The repository contains only the static frontend, build scripts and documentation. Secret scanning is a best-effort safeguard, not a guarantee of clinical or security certification.

## Public deployment

GitHub main is linked to Vercel. The [production demonstration](https://medisahayak-demo.vercel.app) returned HTTP 200 in a signed-out Chrome context. At widths of 390 and 1,440 CSS pixels, both language settings, all five presentation steps, numerical examples, confusion matrices and row rates passed the browser checks. No API calls or uncaught page errors were observed. The response policy includes connect-src 'none'. No project license was added.

The status endpoint, environment file, Python backend and original checkpoint paths each returned HTTP 404 on the public site.
