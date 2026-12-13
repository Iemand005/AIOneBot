import AIOne from "aione-js";

try {
  AIOne.loadModel(process.env.AIONE_MODEL_PATH);
  console.log("MODEL LOADED");
} catch (e) {
  console.log("LOAD ERR:", e.message);
}

try {
  console.log("GPU DEVICE:", AIOne.getGPUDeviceName());
} catch (e) {
  console.log("GPU QUERY ERR:", e.message);
}
