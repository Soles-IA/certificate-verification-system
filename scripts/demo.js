import { network } from "hardhat";

const { ethers } = await network.connect();

// dirección del contrato ya desplegado
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

async function main() {
  const registry = await ethers.getContractAt("CertificateRegistry", CONTRACT_ADDRESS);

  // 1. Crear un certificateId único (hash de datos del estudiante)
  const certId = ethers.keccak256(ethers.toUtf8Bytes("alice-johnson-blockchain-2026"));
  console.log("Certificate ID:", certId);

  // 2. Emitir el certificado (usando el CID real de IPFS que generamos antes)
  const ipfsCid = "QmR2D5TTpfFe3VD7yeYnjw37H8T43vLNAUKwUAswWU2Gxv";
  console.log("\nIssuing certificate...");
  const tx = await registry.issueCertificate(certId, "Alice Johnson", "Blockchain Development", ipfsCid);
  await tx.wait();
  console.log("✓ Certificate issued (tx:", tx.hash + ")");

  // 3. Verificar el certificado on-chain
  console.log("\nVerifying certificate on-chain...");
  const [valid, studentName, course, storedCid, issuedAt] = await registry.verifyCertificate(certId);
  console.log("  Valid:", valid);
  console.log("  Student:", studentName);
  console.log("  Course:", course);
  console.log("  IPFS CID:", storedCid);
  console.log("  Issued at:", new Date(Number(issuedAt) * 1000).toISOString());
  console.log("  Metadata URL: https://gateway.pinata.cloud/ipfs/" + storedCid);
}

main().catch((e) => { console.error(e); process.exit(1); });
