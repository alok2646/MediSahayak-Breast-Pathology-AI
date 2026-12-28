# MediSahayak · Explainable breast pathology AI

[**Open the live bilingual demo →**](https://medisahayak-demo.vercel.app) · [Public repository](https://github.com/alok2646/MediSahayak-Breast-Pathology-AI)

**Alok Kumar** · [GitHub](https://github.com/alok2646) · Research software for IDC patch classification

[Download the offline presentation](https://github.com/alok2646/MediSahayak-Breast-Pathology-AI/raw/main/OFFLINE_PRESENTATION.html) · [Five-minute demonstration](PRESENTATION.md) · [Verification notes](VERIFICATION.md)

![Bilingual MediSahayak dashboard with original research metrics and model architecture](docs/overview.png)

## Research question

Which parts of a tissue patch influence a hybrid model's score, and how much do seven explanation methods agree? MediSahayak lets a researcher trace a prediction to its checkpoint, examine signed and unsigned attributions, and compare measured regions. A second objective is to keep evaluation populations visible so that a patch split with shared patients cannot be mistaken for patient-separated testing.

The public site displays **precomputed evidence**. Its two original-model examples contain only numerical scores and spatial statistics approved for publication. Select Patch 1 or Patch 2 to compare target-specific peaks, tied maxima and raw ranges. No clinical images or patient records are distributed. Live inference, accounts, uploads and PDF generation run only in the private workstation.

## Processing pipeline

1. Validate an authorized 50×50 RGB PNG. Resize to 224×224 and normalize with ImageNet channel statistics.
2. Extract 1,536 EfficientNet-B3 features and 768 Swin Transformer Tiny features. Concatenate them and classify through a 2,304 → 512 → 256 → 2 head.
3. Apply softmax and select the larger score. Dataset classes are benign / IDC− (0) and malignant / IDC+ (1). The scores are uncalibrated.
4. Choose the explanation target. Compare raw map peaks, quadrant weights, top-region overlap and spatial correlation for that target.
5. Ask contextual questions in English, Hindi or Hinglish. The deterministic assistant reads measurements from the current case and attribution maps. It uses no external language model. Export the dialogue and research PDF locally.

The UI uses React, TypeScript, Tailwind CSS and Vite. The local API uses FastAPI, PyTorch, torchvision, Captum, SHAP, OpenCV, SQLite and ReportLab.

## Seven methods

| Method | What the researcher can inspect |
|---|---|
| Grad-CAM | Gradient-weighted CNN activations |
| Grad-CAM++ | Position-dependent weighting of CNN features |
| Saliency | Positive input gradients |
| LIME | Local approximation using 256 masks |
| SHAP GradientExplainer | Signed expected gradients with a normalized zero reference, batch size 1 and 16 samples |
| Sampled Shapley | Separate permutation estimator over 64 regions and eight orders |
| Swin Grad-CAM | Final spatial normalization layer of the Swin branch |

SHAP 0.51.0 ran on CUDA for both classes. The API serializes GPU work and checks the case checkpoint before returning an explanation. A flat map cannot localize a region. Both displayed Swin examples were flat. Differences in raw scale and baseline make direct magnitude comparisons across methods unreliable.

## Verified patch evaluation

| Cohort | Patches | Accuracy | Precision | Recall | Specificity | F1 | ROC-AUC | Test groups also in training |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Original research · default | 45,230 | 88.23% | 79.44% | 79.64% | 91.69% | 79.54% | 0.934128 | 0/42 |
| Previous integration · fallback | 2,084 | 86.85% | 84.28% | 90.86% | 82.79% | 87.44% | 0.935828 | 274/274 |

| Model | TN | FP | FN | TP |
|---|---:|---:|---:|---:|
| Original | 29,557 | 2,679 | 2,646 | 10,348 |
| Previous | 856 | 178 | 96 | 954 |

The original experiment separated patient groups and included all test sizes. The previous experiment independently evaluated eligible native 50×50 patches from a different split. Both weights and cohorts differ. The accuracy gap cannot isolate a model improvement. See [audit metadata and SHA-256 values](src/evaluationAudit.json) and [integration metrics](src/evidence.json).

![Two checkpoint-specific matrices and evaluation protocols](docs/evaluations.png)

## Local installation

This repository contains the static evidence explorer and its source. The GPU workstation is maintained privately. For the presentation alone, download OFFLINE_PRESENTATION.html and open it locally. It needs no account, model or server. To rebuild the static demo, use Node.js 22 with npm and run the following from this repository.

~~~powershell
npm ci
npm run build
npm run preview
~~~

Serve **only public-demo/** as a static site. The standalone HTML is also regenerated. Never publish the workstation root, local development server, private weights, database or reports.

The preview command prints a local address. Use the dashboard’s **Start presentation** button for the five-step tour. To deploy this static repository on Vercel, use the included output directory configuration. Only generated static files are served.

## Limitations and rights

Research only. No diagnosis, stage, grade, patient risk, clinical validation or whole-slide classification is provided. Maps describe the model and cannot verify tissue morphology. Calibration, external site testing and prospective validation remain outstanding.

No project license has been granted with this release. Third-party dependencies retain their respective licenses. Publication grants no dataset or checkpoint rights.
