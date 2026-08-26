import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const PINATA_JWT = process.env.PINATA_JWT;
const PINATA_API = "https://api.pinata.cloud/pinning/pinJSONToIPFS";

/**
 * Uploads certificate metadata to IPFS via Pinata.
 * @param {Object} data - { studentName, course, achievement, issueDate }
 * @returns {Promise<string>} the IPFS CID (used on-chain as the certificate's ipfsHash)
 */
export async function uploadCertificateMetadata(data) {
  if (!PINATA_JWT) {
    throw new Error("PINATA_JWT is not set in .env");
  }

  // Build structured, NFT-style metadata
  const metadata = {
    name: `Certificate - ${data.studentName}`,
    description: `Certificate of achievement in ${data.course}`,
    attributes: [
      { trait_type: "Student", value: data.studentName },
      { trait_type: "Course", value: data.course },
      { trait_type: "Achievement", value: data.achievement || "Completion" },
      { trait_type: "Issue Date", value: data.issueDate || new Date().toISOString() },
    ],
  };

  const body = {
    pinataContent: metadata,
    pinataMetadata: { name: `certificate-${data.studentName}.json` },
  };

  const res = await axios.post(PINATA_API, body, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PINATA_JWT}`,
    },
  });

  // Pinata returns the CID as IpfsHash
  return res.data.IpfsHash;
}
