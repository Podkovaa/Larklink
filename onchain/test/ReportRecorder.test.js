const { expect } = require('chai');
const { ethers } = require('hardhat');

/**
 * Helper to encode the 64‑byte metadata expected by ReportRecorder.
 * Layout (packed via abi.encode):
 *   address workflowId (20 bytes)
 *   bytes22 workflowName (placeholder, ignored)
 *   address workflowOwner (20 bytes)
 *   uint16 reportId (2 bytes)
 */
function encodeMetadata(workflowId, workflowOwner, reportId) {
  // Use a dummy name of 22 zero bytes
  const dummyName = ethers.AbiCoder.defaultAbiCoder().encode(['bytes22'], [ethers.hexlify('0x'.padEnd(44, '0'))]);
  // abi.encode(address, bytes22, address, uint16)
  return ethers.AbiCoder.defaultAbiCoder().encode(
    ['address', 'bytes22', 'address', 'uint16'],
    [workflowId, '0x' + '00'.repeat(22), workflowOwner, reportId]
  );
}

describe('ReportRecorder', function () {
  let recorder;
  let owner;
  let forwarder;
  let workflow;
  let workflowOwner;
  const reportId = 42; // example uint16
  const manifestHash = ethers.hexlify(ethers.randomBytes(32)); // fake SHA‑256 hash

  beforeEach(async function () {
    [owner, forwarder, workflow, workflowOwner] = await ethers.getSigners();
    const Recorder = await ethers.getContractFactory('ReportRecorder');
    recorder = await Recorder.deploy();
    await recorder.waitForDeployment();

    // Whitelist forwarder and workflow
    await recorder.setForwarder(forwarder.address, true);
    await recorder.setWorkflow(workflow.address, true);
  });

  it('accepts valid metadata and hash', async function () {
    const metadata = encodeMetadata(workflow.address, forwarder.address, reportId);
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    const [storedHash, sender, ts] = await recorder.getReport(ethers.hexZeroPad(ethers.hexlify(reportId), 32));
    expect(storedHash).to.equal(manifestHash);
    expect(sender).to.equal(forwarder.address);
    expect(ts).to.be.gt(0);
  });

  it('rejects invalid metadata length', async function () {
    const badMetadata = ethers.hexlify('0x1234');
    await expect(recorder.connect(forwarder).onReport(badMetadata, manifestHash)).to.be.revertedWith('Invalid metadata length');
  });

  it('rejects unwhitelisted forwarder', async function () {
    const metadata = encodeMetadata(workflow.address, forwarder.address, reportId);
    const other = ethers.Wallet.createRandom().connect(ethers.provider);
    await expect(recorder.connect(other).onReport(metadata, manifestHash)).to.be.revertedWith('Forwarder not allowed');
  });

  it('rejects unwhitelisted workflow', async function () {
    const metadata = encodeMetadata(owner.address, forwarder.address, reportId);
    await expect(recorder.connect(forwarder).onReport(metadata, manifestHash)).to.be.revertedWith('Workflow not whitelisted');
  });

  it('rejects workflow owner mismatch', async function () {
    const metadata = encodeMetadata(workflow.address, owner.address, reportId);
    await expect(recorder.connect(forwarder).onReport(metadata, manifestHash)).to.be.revertedWith('Workflow owner mismatch');
  });

  it('is idempotent for same ID and hash', async function () {
    const metadata = encodeMetadata(workflow.address, forwarder.address, reportId);
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    // second call should succeed without reverting
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    const [storedHash] = await recorder.getReport(ethers.hexZeroPad(ethers.hexlify(reportId), 32));
    expect(storedHash).to.equal(manifestHash);
  });

  it('reverts when same ID but different hash', async function () {
    const metadata = encodeMetadata(workflow.address, forwarder.address, reportId);
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    const differentHash = ethers.hexlify(ethers.randomBytes(32));
    await expect(recorder.connect(forwarder).onReport(metadata, differentHash)).to.be.revertedWith('Hash mismatch for existing report');
  });
});
