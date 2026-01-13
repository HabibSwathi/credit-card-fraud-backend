// backend/src/services/faceService.js

import * as faceapi from "face-api.js";
import { Canvas, Image, ImageData } from "canvas";
import path from "path";
import { fileURLToPath } from "url";

// Monkey patch for Node.js
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

// Fix __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Correct model path
const MODEL_PATH = path.join(__dirname, "../face/models");

// -------------------------------------------------
// Load face models (SSD ONLY)
// -------------------------------------------------
export const loadFaceModels = async () => {
  await faceapi.nets.ssdMobilenetv1.loadFromDisk(MODEL_PATH);
  await faceapi.nets.faceLandmark68Net.loadFromDisk(MODEL_PATH);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(MODEL_PATH);

  console.log("✅ Face models (SSD) loaded successfully");
};

// -------------------------------------------------
// Utility: Load base64 image safely
// -------------------------------------------------
const loadImageAsync = (base64) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = base64;
  });
};

// -------------------------------------------------
// Face comparison
// -------------------------------------------------
export default class FaceService {
  static async compareFaces(base64Image, referenceDescriptor) {
    try {
      const img = await loadImageAsync(base64Image);

      const detection = await faceapi
        .detectSingleFace(
          img,
          new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        return { error: "No face detected" };
      }

      if (!referenceDescriptor) {
        return {
          match: false,
          similarityScore: 1,
        };
      }

      const distance = faceapi.euclideanDistance(
        detection.descriptor,
        referenceDescriptor
      );

      const threshold = 0.5;

      return {
        match: distance < threshold,
        similarityScore: distance,
      };
    } catch (error) {
      console.error("❌ Face comparison error:", error);
      return { error: "Face comparison failed" };
    }
  }
}
