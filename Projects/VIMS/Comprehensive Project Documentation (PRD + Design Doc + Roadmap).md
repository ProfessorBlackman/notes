## 1. Product Requirements Document (PRD)

### 1.1 Executive Summary
Project VIMS is an end-to-end engineering solution for creating and managing autonomous Virtual Influencers. The goal is to solve the "Identity Persistence" problem in AI generation, allowing for the monetization of high-fidelity, consistent digital personas on social platforms and subscription services.

### 1.2 Target Audience
* Content Creators / Digital Agencies
* AI Model Managers
* Brands seeking digital brand ambassadors

### 1.3 User Stories
* **As a Creator**, I want my AI model to look identical in every photo so that fans believe she is a real person.
* **As a Manager**, I want to automate the generation of content via scripts to reduce manual labor.
* **As a Developer**, I want to use AWS credits effectively to minimize R&D costs.

### 1.4 Functional Requirements
* **High-Fidelity Generation:** Must support FLUX.2-Dev at 8k resolution.
* **Character Consistency:** <2% facial variance across diverse environments.
* **Automated Pipeline:** Python-based ingestion of raw poses and output of refined character images.
* **Identity Persistence:** Trained LoRA (Low-Rank Adaptation) weights for specific character DNA.

### 1.5 Success Metrics
* **Visual Cohesion:** 100% success rate in manual "Blind A/B" identity testing.
* **Operational Efficiency:** Time-to-content under 5 minutes per image (fully automated).
* **Cost Management:** <$5.00 AWS spend per character launch.

---
This Friday, I'm free from 1pm to 3pm
And on MOnday, I'm free from
## 2. Technical Design Document

### 2.1 System Architecture
The system follows a modular "Pipeline" architecture:
1.  **Ingestion Layer:** S3-hosted "Pose Gallery" (generic human poses).
2.  **Visual Engine:** ComfyUI API running on AWS EC2 G5/G6 instances.
3.  **Consistency Logic:** InstantID + IP-Adapter FaceID for initial dataset prep; LoRA for final production.
4.  **Refinement Layer:** Adetailer/FaceDetailer for skin texture and "Wig" edge blending.

### 2.2 Tech Stack
* **Compute:** AWS EC2 (g5.xlarge / g6.xlarge).
* **Storage:** Amazon S3 (Dataset/Weights) + EBS (Active Training).
* **Models:** FLUX.2-Dev, SDXL (Optional), Llama 4 (Orchestration).
* **Languages/Frameworks:** Python 3.11, FastAPI, Pytorch, ComfyUI API.

### 2.3 Data Flow
1.  `Master_Anchor.png` is uploaded to S3.
2.  `pose_batch_01.zip` is uploaded to S3.
3.  Python Worker triggers:
    * Downloads files to EC2.
    * Calls ComfyUI API with custom JSON workflow.
    * Polls for completion.
    * Uploads `refined_batch_01.zip` back to S3.
4.  Ostris AI-Toolkit consumes refined batch for LoRA training.

### 2.4 Security & Ethics
* **Platform Compliance:** All accounts must be verified with real human documentation as per platform (OnlyFans/Fanvue) terms of service.
* **Data Privacy:** All character data is encrypted at rest in S3.

---

## 3. Project Roadmap

### Phase 1: Research & Development (The "Seed" Phase)
* **Step 1:** Generate the "Master Anchor" (Successive prompting for the Businesswoman persona).
* **Step 2:** Construct the "Pose Gallery" (30 high-quality base poses using ControlNet).
* **Step 3:** Establish the "Swapping" Pipeline (Manual tuning in ComfyUI).

### Phase 2: Automation (The "Pipeline" Phase)
* **Step 1:** Script the S3-to-ComfyUI interaction (Python + Boto3).
* **Step 2:** Implement Face-Masking (SAM) to ensure hair/wig consistency during swaps.
* **Step 3:** Deploy the "Refiner" node for 8k skin textures.

### Phase 3: Training (The "Intelligence" Phase)
* **Step 1:** Train the production LoRA on AWS G5 (2,000 steps).
* **Step 2:** Validate LoRA against 10 "Stress Test" prompts (e.g., character in rain, character at night).
* **Step 3:** Fine-tune LoRA weights for "Portrait" vs "Lifestyle" shots.

### Phase 4: Orchestration & Launch (The "Scale" Phase)
* **Step 1:** Integrate a persona-driven LLM (Llama 4) for autonomous DMs.
* **Step 2:** Build the monetization dashboard (Next.js) for content scheduling.
* **Step 3:** Beta launch on AI-friendly platforms (Fansly/Fanvue).

---

## 4. Maintenance & Support
* **Model Drift:** Re-train LoRA every 3 months with new "lifestyle" images to keep content fresh.
* **Inference Costs:** Monitor Spot Instance pricing to switch regions (us-east-1 vs eu-west-1) based on availability.