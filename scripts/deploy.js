import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  console.log("Deploying CertificateRegistry...");

  const Factory = await ethers.getContractFactory("CertificateRegistry");
  const registry = await Factory.deploy();
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  const admin = await registry.admin();

  console.log("✓ CertificateRegistry deployed to:", address);
  console.log("  Admin set to:", admin);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
