import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("CertificateRegistry", function () {
  // helper: deploy a fresh contract and return it plus some signers
  async function deploy() {
    const [admin, other, newAdmin] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("CertificateRegistry");
    const registry = await Factory.deploy();
    await registry.waitForDeployment();
    return { registry, admin, other, newAdmin };
  }

  // a sample certificate id (keccak256 of some string)
  const certId = ethers.keccak256(ethers.toUtf8Bytes("student-1-math-2026"));

  it("lets the admin issue a certificate and verifies it", async function () {
    const { registry } = await deploy();
    await registry.issueCertificate(certId, "Alice", "Mathematics", "QmIpfsHash123");

    const [valid, studentName, course, ipfsHash] = await registry.verifyCertificate(certId);
    expect(valid).to.equal(true);
    expect(studentName).to.equal("Alice");
    expect(course).to.equal("Mathematics");
    expect(ipfsHash).to.equal("QmIpfsHash123");
  });

  it("blocks a non-admin from issuing (access control)", async function () {
    const { registry, other } = await deploy();
    await expect(
      registry.connect(other).issueCertificate(certId, "Eve", "Hacking", "QmFake")
    ).to.be.revertedWithCustomError(registry, "NotAdmin");
  });

  it("prevents issuing the same certificate id twice", async function () {
    const { registry } = await deploy();
    await registry.issueCertificate(certId, "Alice", "Mathematics", "QmIpfsHash123");
    await expect(
      registry.issueCertificate(certId, "Alice", "Mathematics", "QmIpfsHash123")
    ).to.be.revertedWithCustomError(registry, "AlreadyIssued");
  });

  it("lets the admin revoke a certificate", async function () {
    const { registry } = await deploy();
    await registry.issueCertificate(certId, "Alice", "Mathematics", "QmIpfsHash123");
    await registry.revokeCertificate(certId);

    const [valid] = await registry.verifyCertificate(certId);
    expect(valid).to.equal(false);
  });

  it("returns valid=false for a certificate that does not exist", async function () {
    const { registry } = await deploy();
    const unknownId = ethers.keccak256(ethers.toUtf8Bytes("nobody"));
    const [valid] = await registry.verifyCertificate(unknownId);
    expect(valid).to.equal(false);
  });

  it("transfers admin, and rejects the zero address", async function () {
    const { registry, newAdmin } = await deploy();
    await registry.transferAdmin(newAdmin.address);
    expect(await registry.admin()).to.equal(newAdmin.address);

    await expect(
      registry.connect(newAdmin).transferAdmin(ethers.ZeroAddress)
    ).to.be.revertedWithCustomError(registry, "ZeroAddress");
  });
});
