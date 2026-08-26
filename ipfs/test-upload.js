import { uploadCertificateMetadata } from "./pinata.js";

async function main() {
  console.log("Uploading test certificate metadata to IPFS via Pinata...");
  const cid = await uploadCertificateMetadata({
    studentName: "Alice Johnson",
    course: "Blockchain Development",
    achievement: "Distinction",
    issueDate: "2026-08-25",
  });
  console.log("✓ Uploaded! CID:", cid);
  console.log("  View at: https://gateway.pinata.cloud/ipfs/" + cid);
}

main().catch((e) => {
  console.error("Upload failed:", e.response?.data || e.message);
  process.exit(1);
});
